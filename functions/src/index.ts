/**
 * Sureliner Logistics - Firebase Cloud Functions (scaffold)
 *
 * IMPORTANT:
 * - Paystack SECRET key must ONLY be used here (server-side). Never expose it in VITE_ env vars.
 * - Do NOT trust frontend payment success redirects. Verify via Paystack API and/or webhook.
 * - Do NOT send emails directly from the React frontend. Use a provider here (Resend/SendGrid/SES etc.).
 *
 * Setup:
 *   firebase functions:secrets:set PAYSTACK_SECRET_KEY
 *   firebase functions:secrets:set PAYSTACK_WEBHOOK_SECRET (if used)
 *   firebase functions:secrets:set EMAIL_PROVIDER_API_KEY
 *   firebase functions:secrets:set EMAIL_FROM
 *
 * Deploy:
 *   firebase deploy --only functions
 */
import { onRequest } from 'firebase-functions/v2/https';
import { defineSecret } from 'firebase-functions/params';
import * as admin from 'firebase-admin';
import crypto from 'node:crypto';

admin.initializeApp();
const db = admin.firestore();

const PAYSTACK_SECRET_KEY = defineSecret('PAYSTACK_SECRET_KEY');
const EMAIL_PROVIDER_API_KEY = defineSecret('EMAIL_PROVIDER_API_KEY');
const EMAIL_FROM = defineSecret('EMAIL_FROM');

type PaystackVerifyResponse = {
  status: boolean;
  message: string;
  data?: {
    status: string; // 'success' | ...
    reference: string;
    amount: number; // kobo
    currency: string;
    paid_at?: string;
    id?: number;
    metadata?: Record<string, unknown>;
    customer?: { email?: string };
  };
};

async function verifyPaystackTransaction(reference: string, secretKey: string): Promise<PaystackVerifyResponse> {
  const res = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${secretKey}`,
      'Content-Type': 'application/json',
    },
  });
  return (await res.json()) as PaystackVerifyResponse;
}

function timingSafeEqualHex(a: string, b: string): boolean {
  const aBuf = Buffer.from(a);
  const bBuf = Buffer.from(b);
  if (aBuf.length !== bBuf.length) return false;
  return crypto.timingSafeEqual(aBuf, bBuf);
}

/**
 * POST /paystackWebhook
 * Paystack webhook endpoint. Configure this URL in your Paystack dashboard.
 * - Verifies x-paystack-signature using HMAC SHA512 and PAYSTACK_SECRET_KEY.
 * - Confirms transaction amount/currency/reference against stored payment record.
 * - Updates payment + shipment atomically (idempotent).
 */
export const paystackWebhook = onRequest(
  { secrets: [PAYSTACK_SECRET_KEY], cors: false, region: 'europe-west1' },
  async (req, res) => {
    if (req.method !== 'POST') {
      res.status(405).send('Method Not Allowed');
      return;
    }

    const secret = PAYSTACK_SECRET_KEY.value();
    const signature = req.header('x-paystack-signature') || '';
    const rawBody = JSON.stringify(req.body);
    const hash = crypto.createHmac('sha512', secret).update(rawBody).digest('hex');

    if (!signature || !timingSafeEqualHex(hash, signature)) {
      res.status(401).send('Invalid signature');
      return;
    }

    const event = req.body;
    const eventType = event?.event;
    const data = event?.data;

    // We only act on successful charge events.
    if (eventType !== 'charge.success') {
      res.status(200).json({ received: true, ignored: eventType });
      return;
    }

    const reference: string = data?.reference;
    const amountKobo: number = data?.amount;
    const currency: string = data?.currency;
    const paidAt: string = data?.paid_at || new Date().toISOString();
    const transactionId = data?.id ? String(data.id) : undefined;

    if (!reference || !amountKobo || !currency) {
      res.status(400).send('Missing payment data');
      return;
    }

    // Find matching payment by paystackReference/bookingReference metadata.
    const paymentsSnap = await db.collection('payments').where('paystackReference', '==', reference).limit(1).get();
    let paymentDoc = paymentsSnap.docs[0];

    // Fallback: try to locate by metadata booking reference if stored differently.
    if (!paymentDoc) {
      const bookingRef = data?.metadata?.booking_reference;
      if (bookingRef) {
        const byBooking = await db.collection('payments').where('bookingReference', '==', bookingRef).limit(1).get();
        paymentDoc = byBooking.docs[0];
      }
    }

    if (!paymentDoc) {
      // Store an unmatched record for admin review (idempotent by reference).
      await db.collection('payment_webhook_events').doc(reference).set({
        reference,
        eventType,
        amountKobo,
        currency,
        paidAt,
        transactionId,
        matched: false,
        raw: event,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      }, { merge: true });
      res.status(200).json({ received: true, matched: false });
      return;
    }

    const payment = paymentDoc.data() as any;

    // Idempotency: if already verified/paid for same reference, exit cleanly.
    if (payment.status === 'paid' && payment.paystackReference === reference) {
      res.status(200).json({ received: true, idempotent: true });
      return;
    }

    // Amount/currency verification.
    const expectedAmount = Math.round(Number(payment.amount || 0) * 100);
    if (expectedAmount > 0 && expectedAmount !== amountKobo) {
      await paymentDoc.ref.update({
        status: 'payment_pending',
        verificationNote: `Amount mismatch. Expected ${expectedAmount} kobo, got ${amountKobo}.`,
        paystackReference: reference,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });
      res.status(200).json({ received: true, verified: false, reason: 'amount_mismatch' });
      return;
    }
    if (String(payment.currency || 'NGN').toUpperCase() !== String(currency).toUpperCase()) {
      await paymentDoc.ref.update({
        status: 'payment_pending',
        verificationNote: `Currency mismatch. Expected ${payment.currency}, got ${currency}.`,
        paystackReference: reference,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });
      res.status(200).json({ received: true, verified: false, reason: 'currency_mismatch' });
      return;
    }

    // Update payment + invoice + shipment.
    const batch = db.batch();
    batch.update(paymentDoc.ref, {
      status: 'paid',
      paystackReference: reference,
      paystackTransactionId: transactionId || null,
      verifiedAt: paidAt,
      verificationSource: 'paystack_webhook',
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      paidAt,
    });

    // Invoice
    const invSnap = await db.collection('invoices').where('bookingReference', '==', payment.bookingReference).limit(1).get();
    if (!invSnap.empty) {
      batch.update(invSnap.docs[0].ref, {
        paymentStatus: 'paid',
        paidAt,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });
    }

    // Shipment
    const shipSnap = await db.collection('shipments').where('bookingReference', '==', payment.bookingReference).limit(1).get();
    if (!shipSnap.empty) {
      const ship = shipSnap.docs[0].data() as any;
      batch.update(shipSnap.docs[0].ref, {
        paymentStatus: 'paid',
        paidAt,
        status: ship.status === 'awaiting_payment' ? 'payment_confirmed' : ship.status,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });
    }

    // Audit log / webhook record
    const eventRef = db.collection('payment_webhook_events').doc(reference);
    batch.set(eventRef, {
      reference,
      eventType,
      amountKobo,
      currency,
      paidAt,
      transactionId,
      matched: true,
      paymentId: paymentDoc.id,
      bookingReference: payment.bookingReference,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    }, { merge: true });

    await batch.commit();
    res.status(200).json({ received: true, verified: true });
  },
);

/**
 * POST /verifyPaystackPayment
 * Callable-style HTTP endpoint for manual/explicit verification from trusted admin flows.
 * In production, protect this with Firebase Auth + admin role checks.
 */
export const verifyPaystackPayment = onRequest(
  { secrets: [PAYSTACK_SECRET_KEY], cors: true, region: 'europe-west1' },
  async (req, res) => {
    if (req.method !== 'POST') {
      res.status(405).json({ error: 'Method Not Allowed' });
      return;
    }

    // TODO: verify Firebase Auth ID token and admin role before proceeding.
    // const authHeader = req.header('Authorization') || '';
    // const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';
    // const decoded = await admin.auth().verifyIdToken(token);
    // then confirm decoded.uid has admin role in users collection.

    const { reference, bookingReference } = req.body || {};
    if (!reference) {
      res.status(400).json({ error: 'Missing reference' });
      return;
    }

    const secret = PAYSTACK_SECRET_KEY.value();
    const result = await verifyPaystackTransaction(String(reference), secret);
    const data = result.data;

    if (!result.status || !data || data.status !== 'success') {
      res.status(400).json({ verified: false, message: result.message || 'Verification failed', data: result.data || null });
      return;
    }

    // TODO: locate payment record by reference/bookingReference, validate amount/currency, then mark paid.
    // Keep idempotent.
    res.status(200).json({
      verified: true,
      reference: data.reference,
      amountKobo: data.amount,
      currency: data.currency,
      paidAt: data.paid_at || null,
      transactionId: data.id || null,
      bookingReference: bookingReference || data.metadata?.['booking_reference'] || null,
      note: 'Server verification succeeded. Wire this response to your Firestore payment update with admin auth + amount checks.',
    });
  },
);

/**
 * POST /sendTrackingEmail
 * Sends tracking email after tracking is issued.
 * In production, protect with admin auth / internal invocation and plug in a real provider.
 */
export const sendTrackingEmail = onRequest(
  { secrets: [EMAIL_PROVIDER_API_KEY, EMAIL_FROM], cors: true, region: 'europe-west1' },
  async (req, res) => {
    if (req.method !== 'POST') {
      res.status(405).json({ error: 'Method Not Allowed' });
      return;
    }

    // TODO: verify Firebase Auth ID token and admin role before proceeding.

    const { to, customerName, bookingReference, carrierName, trackingNumber, trackingUrl } = req.body || {};
    if (!to || !trackingNumber || !bookingReference) {
      res.status(400).json({ error: 'Missing required fields (to, bookingReference, trackingNumber).' });
      return;
    }

    // TODO: integrate your provider (Resend/SendGrid/SES). Example payload shape:
    const payload = {
      from: EMAIL_FROM.value() || 'Sureliner Logistics <surelinerco@gmail.com>',
      to,
      subject: `Your Sureliner tracking number (${bookingReference})`,
      text: [
        `Dear ${customerName || 'Customer'},`,
        '',
        'Your shipment tracking details are ready.',
        `Booking reference: ${bookingReference}`,
        `Carrier: ${carrierName || 'Carrier'}`,
        `Tracking number: ${trackingNumber}`,
        trackingUrl ? `Track here: ${trackingUrl}` : '',
        '',
        'Tracking updates depend on the carrier scanning and updating your shipment.',
        '',
        'Sureliner Logistics',
      ].filter(Boolean).join('\n'),
    };

    // Provider not wired in this scaffold — return a clear failure-safe response.
    console.log('Tracking email payload (provider not wired):', { ...payload, to: '[redacted]' });
    res.status(501).json({
      sent: false,
      error: 'Email provider not configured. Set EMAIL_PROVIDER_API_KEY/EMAIL_FROM and implement the provider call in functions/src/index.ts.',
    });
  },
);
