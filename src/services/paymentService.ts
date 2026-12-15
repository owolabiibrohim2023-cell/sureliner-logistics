import type { Invoice, PaymentRecord, PaymentMethod } from '@/types';
import { generateId } from '@/utils/format';
import {
  getAllInvoices,
  getAllPayments,
  getAllShipments,
  getShipmentByBookingReference,
} from './shipmentService';
import { loadFromStorage, saveToStorage } from './storage';
import { createNotification } from './shipmentService';

const PAYMENTS_KEY = 'payments';
const INVOICES_KEY = 'invoices';
const SHIPMENTS_KEY = 'shipments';

export type PaymentLookupResult =
  | { type: 'invoice'; invoice: Invoice; payment: PaymentRecord | undefined }
  | { type: 'booking'; invoice: Invoice | undefined; payment: PaymentRecord | undefined; bookingReference: string }
  | { type: 'not_found' };

export function lookupPayment(reference: string): PaymentLookupResult {
  const ref = reference.trim().toLowerCase();
  if (!ref) return { type: 'not_found' };

  const invoices = getAllInvoices();
  const payments = getAllPayments();

  const invoice = invoices.find((i) => i.invoiceReference.toLowerCase() === ref);
  if (invoice) {
    const payment = payments.find((p) => p.invoiceReference.toLowerCase() === ref);
    return { type: 'invoice', invoice, payment };
  }

  const payment = payments.find((p) => p.bookingReference.toLowerCase() === ref);
  const bookingInvoice = invoices.find((i) => i.bookingReference.toLowerCase() === ref);
  if (payment || bookingInvoice) {
    return { type: 'booking', invoice: bookingInvoice, payment, bookingReference: reference.trim() };
  }

  // also allow tracking number lookup for convenience
  const shipment = getAllShipments().find((s) => s.trackingNumber.toLowerCase() === ref);
  if (shipment) {
    const p = payments.find((x) => x.bookingReference === shipment.bookingReference);
    const inv = invoices.find((x) => x.bookingReference === shipment.bookingReference);
    return { type: 'booking', invoice: inv, payment: p, bookingReference: shipment.bookingReference };
  }

  return { type: 'not_found' };
}

export function isPaystackConfigured(): boolean {
  return Boolean(import.meta.env.VITE_PAYSTACK_PUBLIC_KEY);
}

export function getPaystackPublicKey(): string {
  return (import.meta.env.VITE_PAYSTACK_PUBLIC_KEY as string) || '';
}

/**
 * Maps our UI payment method to Paystack channel names.
 * Paystack channels: card, bank, ussd, qr, mobile_money, bank_transfer, eft
 */
export function toPaystackChannels(method: PaymentMethod): string[] {
  switch (method) {
    case 'card':
      return ['card'];
    case 'bank_transfer':
      return ['bank_transfer', 'bank'];
    case 'ussd':
      return ['ussd'];
    case 'cash':
      return []; // cash is not processed via Paystack
    default:
      return ['card', 'bank_transfer', 'ussd', 'bank', 'qr'];
  }
}

export function allPaystackChannels(): string[] {
  return ['card', 'bank_transfer', 'ussd', 'bank', 'qr', 'mobile_money'];
}

let paystackScriptPromise: Promise<void> | null = null;

export function loadPaystackScript(): Promise<void> {
  if (typeof window === 'undefined') return Promise.reject(new Error('Window not available'));
  if ((window as any).PaystackPop) return Promise.resolve();
  if (paystackScriptPromise) return paystackScriptPromise;

  paystackScriptPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector('script[data-paystack="true"]') as HTMLScriptElement | null;
    if (existing) {
      existing.addEventListener('load', () => resolve());
      existing.addEventListener('error', () => reject(new Error('Failed to load Paystack script.')));
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://js.paystack.co/v1/inline.js';
    script.async = true;
    script.defer = true;
    script.dataset.paystack = 'true';
    script.onload = () => resolve();
    script.onerror = () => {
      paystackScriptPromise = null;
      reject(new Error('Could not load Paystack. Please check your internet connection and try again.'));
    };
    document.head.appendChild(script);
  });

  return paystackScriptPromise;
}

export interface PaystackPaymentInput {
  email: string;
  amountNaira: number;
  reference: string;
  customerName: string;
  phone?: string;
  bookingReference: string;
  invoiceReference: string;
  channels: string[];
  metadata?: Record<string, unknown>;
}

export interface PaystackPaymentResult {
  reference: string;
  status: string;
  message: string;
  transactionId?: string;
}

export async function payWithPaystack(input: PaystackPaymentInput): Promise<PaystackPaymentResult> {
  const key = getPaystackPublicKey();
  if (!key) {
    throw new Error('Paystack public key is not configured. Add VITE_PAYSTACK_PUBLIC_KEY to your environment.');
  }
  if (!input.email) {
    throw new Error('A valid email address is required for Paystack payment.');
  }
  if (!input.amountNaira || input.amountNaira <= 0) {
    throw new Error('A valid payment amount is required. Please confirm the shipment amount first.');
  }

  await loadPaystackScript();
  const PaystackPop = (window as any).PaystackPop;
  if (!PaystackPop) {
    throw new Error('Paystack could not be initialized. Please try again.');
  }

  return new Promise<PaystackPaymentResult>((resolve, reject) => {
    try {
      const handler = PaystackPop.setup({
        key,
        email: input.email,
        amount: Math.round(input.amountNaira * 100), // kobo
        currency: 'NGN',
        ref: input.reference,
        channels: input.channels && input.channels.length > 0 ? input.channels : undefined,
        metadata: {
          custom_fields: [
            {
              display_name: 'Customer Name',
              variable_name: 'customer_name',
              value: input.customerName,
            },
            {
              display_name: 'Booking Reference',
              variable_name: 'booking_reference',
              value: input.bookingReference,
            },
            {
              display_name: 'Invoice Reference',
              variable_name: 'invoice_reference',
              value: input.invoiceReference,
            },
          ],
          ...(input.metadata || {}),
        },
        callback: (response: any) => {
          resolve({
            reference: response?.reference || input.reference,
            status: response?.status || 'success',
            message: response?.message || 'Payment completed.',
            transactionId: response?.transaction || response?.trans,
          });
        },
        onClose: () => {
          reject(new Error('Payment window was closed before completion.'));
        },
      });
      handler.openIframe();
    } catch (err: any) {
      reject(new Error(err?.message || 'Could not open Paystack checkout.'));
    }
  });
}

export function recordPaystackPayment(input: {
  bookingReference: string;
  invoiceReference: string;
  amount: number;
  currency: string;
  method: PaymentMethod;
  customerId: string;
  customerName: string;
  paystackReference: string;
  gatewayResponse?: string;
}): PaymentRecord {
  const payments = getAllPayments();
  const invoices = getAllInvoices();
  const shipments = getAllShipments();
  const now = new Date().toISOString();

  // IMPORTANT: A Paystack frontend callback is NOT server-side verification.
  // We record this as PAYMENT_PENDING (awaiting verification). In production,
  // a Cloud Function webhook/verify endpoint must confirm the transaction and
  // mark it as paid using the Paystack secret key.
  let payment = payments.find(
    (p) =>
      p.bookingReference.toLowerCase() === input.bookingReference.toLowerCase() ||
      p.invoiceReference.toLowerCase() === input.invoiceReference.toLowerCase(),
  );

  const description = `Paystack callback received (${formatMethod(input.method)}) — Ref: ${input.paystackReference}. ${input.gatewayResponse ? `Gateway: ${input.gatewayResponse}.` : ''} Awaiting server-side verification.`.trim();
  const linkedShipment = shipments.find((s) => s.bookingReference.toLowerCase() === input.bookingReference.toLowerCase());
  const shipmentId = linkedShipment?.id || payment?.shipmentId || '';

  if (payment) {
    payment = {
      ...payment,
      shipmentId,
      status: 'payment_pending',
      paymentMethod: input.method,
      amount: input.amount,
      paystackReference: input.paystackReference,
      description,
    };
    saveToStorage(PAYMENTS_KEY, payments.map((p) => (p.id === payment!.id ? payment! : p)));
  } else {
    payment = {
      id: generateId('pay'),
      customerId: input.customerId,
      customerName: input.customerName,
      shipmentId,
      bookingReference: input.bookingReference,
      invoiceReference: input.invoiceReference,
      amount: input.amount,
      currency: input.currency,
      status: 'payment_pending',
      paymentMethod: input.method,
      paystackReference: input.paystackReference,
      description,
      createdAt: now,
    };
    saveToStorage(PAYMENTS_KEY, [payment, ...payments]);
  }

  // Update invoice/shipment as pending verification (NOT paid)
  const invIdx = invoices.findIndex(
    (i) =>
      i.invoiceReference.toLowerCase() === input.invoiceReference.toLowerCase() ||
      i.bookingReference.toLowerCase() === input.bookingReference.toLowerCase(),
  );
  if (invIdx !== -1) {
    invoices[invIdx] = { ...invoices[invIdx], paymentStatus: 'payment_pending', amount: input.amount };
    saveToStorage(INVOICES_KEY, invoices);
  }

  const shipIdx = shipments.findIndex(
    (s) => s.bookingReference.toLowerCase() === input.bookingReference.toLowerCase(),
  );
  if (shipIdx !== -1) {
    shipments[shipIdx] = { ...shipments[shipIdx], paymentStatus: 'payment_pending', amount: input.amount, updatedAt: now };
    saveToStorage(SHIPMENTS_KEY, shipments);
  }

  createNotification({
    userId: input.customerId,
    title: 'Payment callback received',
    message: `Paystack payment callback for ${input.bookingReference} was received (Ref: ${input.paystackReference}). Final confirmation requires server-side verification.`,
    type: 'payment',
    link: '/dashboard/payments',
  });

  return payment as PaymentRecord;
}

export interface SimulatedPaymentInput {
  bookingReference: string;
  invoiceReference: string;
  amount: number;
  currency: string;
  method: PaymentMethod;
  customerId: string;
  customerName: string;
}

export interface SimulatedPaymentResult {
  success: boolean;
  reference: string;
  message: string;
  payment: PaymentRecord;
}

/**
 * DEMO MODE payment simulation.
 *
 * Production integration point:
 * - Use payWithPaystack() on the client with VITE_PAYSTACK_PUBLIC_KEY.
 * - Verify the transaction on the server using your Paystack SECRET key.
 * - Finalize payment status via a webhook (see firestore.rules).
 *
 * NEVER mark payments as successful on the client alone in production without server verification.
 */
export async function simulatePayment(input: SimulatedPaymentInput): Promise<SimulatedPaymentResult> {
  // Simulate network latency
  await new Promise((resolve) => setTimeout(resolve, 1600));

  const payments = getAllPayments();
  const invoices = getAllInvoices();
  const shipments = getAllShipments();
  const now = new Date().toISOString();
  const txRef = `DEMO-${generateId('TX')}`;

  let payment = payments.find(
    (p) =>
      p.bookingReference.toLowerCase() === input.bookingReference.toLowerCase() ||
      p.invoiceReference.toLowerCase() === input.invoiceReference.toLowerCase(),
  );

  const linkedShipment = shipments.find((s) => s.bookingReference.toLowerCase() === input.bookingReference.toLowerCase());
  const shipmentId = linkedShipment?.id || payment?.shipmentId || '';

  if (payment) {
    payment = {
      ...payment,
      shipmentId,
      status: 'paid',
      paymentMethod: input.method,
      amount: input.amount,
      paidAt: now,
      verifiedAt: now,
      verificationSource: 'demo',
      description: `Simulated demo payment via ${formatMethod(input.method)} (${txRef}) — NOT a real charge.`,
    };
    saveToStorage(PAYMENTS_KEY, payments.map((p) => (p.id === payment!.id ? payment! : p)));
  } else {
    payment = {
      id: generateId('pay'),
      customerId: input.customerId,
      customerName: input.customerName,
      shipmentId,
      bookingReference: input.bookingReference,
      invoiceReference: input.invoiceReference,
      amount: input.amount,
      currency: input.currency,
      status: 'paid',
      paymentMethod: input.method,
      description: `Simulated demo payment via ${formatMethod(input.method)} (${txRef}) — NOT a real charge.`,
      createdAt: now,
      paidAt: now,
      verifiedAt: now,
      verificationSource: 'demo',
    };
    saveToStorage(PAYMENTS_KEY, [payment, ...payments]);
  }

  // Update invoice
  const invIdx = invoices.findIndex(
    (i) =>
      i.invoiceReference.toLowerCase() === input.invoiceReference.toLowerCase() ||
      i.bookingReference.toLowerCase() === input.bookingReference.toLowerCase(),
  );
  if (invIdx !== -1) {
    invoices[invIdx] = { ...invoices[invIdx], paymentStatus: 'paid', amount: input.amount };
    saveToStorage(INVOICES_KEY, invoices);
  }

  // Update shipment payment status (demo). In production this happens only after server-side verification.
  const shipIdx = shipments.findIndex(
    (s) => s.bookingReference.toLowerCase() === input.bookingReference.toLowerCase(),
  );
  if (shipIdx !== -1) {
    const prev = shipments[shipIdx];
    shipments[shipIdx] = {
      ...prev,
      paymentStatus: 'paid',
      paidAt: now,
      amount: input.amount,
      status: prev.status === 'awaiting_payment' ? 'payment_confirmed' : prev.status,
      updatedAt: now,
    };
    saveToStorage(SHIPMENTS_KEY, shipments);
  }

  createNotification({
    userId: input.customerId,
    title: 'Payment recorded (demo)',
    message: `A simulated demo payment for ${input.bookingReference} was recorded (${txRef}). No real charge was made.`,
    type: 'payment',
    link: '/dashboard/payments',
  });

  return {
    success: true,
    reference: txRef,
    message: 'Simulated demo payment recorded successfully. No real charge was made.',
    payment: payment as PaymentRecord,
  };
}

function formatMethod(method: PaymentMethod): string {
  switch (method) {
    case 'card': return 'Card';
    case 'bank_transfer': return 'Bank Transfer';
    case 'ussd': return 'USSD';
    case 'cash': return 'Cash';
    default: return method;
  }
}

export function getPayments(): PaymentRecord[] {
  return getAllPayments();
}

export function getInvoices(): Invoice[] {
  return getAllInvoices();
}
