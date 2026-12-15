import type { BookingFormData, Shipment, ShipmentStatus, TrackingEvent } from '@/types';
import { generateBookingReference, generateId, generateInvoiceReference, generateTrackingNumber } from '@/utils/format';
import { SHIPMENT_STATUS_LABELS } from '@/utils/constants';
import { seedShipments, seedPayments, seedInvoices, seedNotifications } from './mockData';
import { loadFromStorage, saveToStorage } from './storage';
import type { PaymentRecord, Invoice, Notification } from '@/types';

const SHIPMENTS_KEY = 'shipments';
const PAYMENTS_KEY = 'payments';
const INVOICES_KEY = 'invoices';
const NOTIFICATIONS_KEY = 'notifications';

function nowIso() {
  return new Date().toISOString();
}

function ensureSeed<T>(key: string, seed: T[]): T[] {
  const existing = loadFromStorage<T[] | null>(key, null);
  if (existing && Array.isArray(existing)) return existing;
  saveToStorage(key, seed);
  return seed;
}

export function getAllShipments(): Shipment[] {
  return ensureSeed<Shipment>(SHIPMENTS_KEY, seedShipments);
}

export function getAllPayments(): PaymentRecord[] {
  return ensureSeed<PaymentRecord>(PAYMENTS_KEY, seedPayments);
}

export function getAllInvoices(): Invoice[] {
  return ensureSeed<Invoice>(INVOICES_KEY, seedInvoices);
}

export function getAllNotifications(): Notification[] {
  return ensureSeed<Notification>(NOTIFICATIONS_KEY, seedNotifications);
}

function saveShipments(shipments: Shipment[]) {
  saveToStorage(SHIPMENTS_KEY, shipments);
}
function savePayments(payments: PaymentRecord[]) {
  saveToStorage(PAYMENTS_KEY, payments);
}
function saveInvoices(invoices: Invoice[]) {
  saveToStorage(INVOICES_KEY, invoices);
}
function saveNotifications(notifications: Notification[]) {
  saveToStorage(NOTIFICATIONS_KEY, notifications);
}

export function getShipmentByTrackingNumber(trackingNumber: string): Shipment | undefined {
  const norm = trackingNumber.trim().toLowerCase();
  return getAllShipments().find((s) => s.trackingNumber.toLowerCase() === norm);
}

export function getShipmentById(id: string): Shipment | undefined {
  return getAllShipments().find((s) => s.id === id);
}

export function getShipmentByBookingReference(ref: string): Shipment | undefined {
  const norm = ref.trim().toLowerCase();
  return getAllShipments().find((s) => s.bookingReference.toLowerCase() === norm);
}

export function getShipmentsByCustomer(customerId: string): Shipment[] {
  return getAllShipments()
    .filter((s) => s.customerId === customerId)
    .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
}

export function getPaymentsByCustomer(customerId: string): PaymentRecord[] {
  return getAllPayments()
    .filter((p) => p.customerId === customerId)
    .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
}

export function getInvoicesByCustomer(customerId: string): Invoice[] {
  return getAllInvoices()
    .filter((i) => i.customerId === customerId)
    .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
}

export function getNotificationsByUser(userId: string): Notification[] {
  return getAllNotifications()
    .filter((n) => n.userId === userId)
    .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
}

export function markNotificationRead(notificationId: string): void {
  const list = getAllNotifications().map((n) =>
    n.id === notificationId ? { ...n, read: true } : n,
  );
  saveNotifications(list);
}

export function markAllNotificationsRead(userId: string): void {
  const list = getAllNotifications().map((n) =>
    n.userId === userId ? { ...n, read: true } : n,
  );
  saveNotifications(list);
}

export function createNotification(input: Omit<Notification, 'id' | 'createdAt' | 'read'> & { read?: boolean }): Notification {
  const notification: Notification = {
    id: generateId('ntf'),
    createdAt: nowIso(),
    read: input.read ?? false,
    ...input,
  };
  const list = getAllNotifications();
  saveNotifications([notification, ...list]);
  return notification;
}

export interface CreateBookingResult {
  shipment: Shipment;
  invoice: Invoice;
  payment: PaymentRecord;
}

export interface BookingCreateInput {
  sender: { fullName: string; phone: string; email?: string; address: string; city: string; state: string; country: string; };
  receiver: { fullName: string; phone: string; email?: string; address: string; city: string; state: string; country: string; };
  package: { description: string; category: string; weight: string; quantity: number; dimensions?: string; declaredValue?: string; specialInstructions?: string; };
  shippingMethod: string;
  pickupPreference: 'pickup' | 'dropoff';
  deliveryPreference: 'door_delivery' | 'pickup_point';
  termsAccepted: boolean;
  termsAcceptedAt?: string;
}

export function createBooking(form: BookingCreateInput, customerId: string): CreateBookingResult {
  const createdAt = nowIso();
  const shipmentId = generateId('shp');
  const trackingNumber = generateTrackingNumber(); // Internal Sureliner reference (NOT a carrier tracking number)
  const bookingReference = generateBookingReference();
  const invoiceReference = generateInvoiceReference();
  const termsAcceptedAt = form.termsAcceptedAt || createdAt;

  const event: TrackingEvent = {
    id: generateId('evt'),
    shipmentId,
    status: 'awaiting_payment',
    title: 'Booking received',
    description: 'Your shipment booking was created. Payment confirmation is required before processing.',
    location: `${form.sender.city}, ${form.sender.state}`,
    timestamp: createdAt,
  };

  const shipment: Shipment = {
    id: shipmentId,
    trackingNumber,
    bookingReference,
    customerId,
    sender: { ...form.sender },
    receiver: { ...form.receiver },
    package: { ...form.package },
    shippingMethod: form.shippingMethod,
    pickupPreference: form.pickupPreference,
    deliveryPreference: form.deliveryPreference,
    status: 'awaiting_payment',
    carrierId: null,
    carrierName: null,
    carrierTrackingNumber: null,
    trackingIssuanceStatus: 'not_issued',
    trackingIssuedAt: null,
    trackingEmailStatus: 'not_sent',
    trackingEmailSentAt: null,
    currency: 'NGN',
    paymentStatus: 'unpaid',
    paidAt: null,
    termsAcceptance: {
      accepted: !!form.termsAccepted,
      acceptedAt: form.termsAccepted ? termsAcceptedAt : null,
      version: '2026-12',
      termsUrl: '/terms-and-conditions',
      privacyUrl: '/privacy',
      acceptedFrom: 'booking',
    },
    createdAt,
    updatedAt: createdAt,
    events: [event],
  };

  const invoice: Invoice = {
    id: generateId('inv'),
    invoiceReference,
    customerId,
    customerName: form.sender.fullName,
    shipmentId,
    bookingReference,
    amount: 0,
    currency: 'NGN',
    paymentStatus: 'unpaid',
    dueDate: createdAt.slice(0, 10),
    createdAt,
    items: [
      { label: `Shipment charge (${form.shippingMethod}) — amount to be confirmed by Sureliner Logistics`, amount: 0 },
    ],
  };

  const payment: PaymentRecord = {
    id: generateId('pay'),
    customerId,
    customerName: form.sender.fullName,
    shipmentId,
    bookingReference,
    invoiceReference,
    amount: 0,
    currency: 'NGN',
    status: 'unpaid',
    paymentMethod: null,
    description: 'Shipment booking — awaiting payment confirmation',
    createdAt,
  };

  const shipments = getAllShipments();
  saveShipments([shipment, ...shipments]);
  savePayments([payment, ...getAllPayments()]);
  saveInvoices([invoice, ...getAllInvoices()]);

  createNotification({
    userId: customerId,
    title: 'Booking created',
    message: `Your booking ${bookingReference} was created (internal ref: ${trackingNumber}). Carrier tracking will be issued after payment confirmation and processing.`,
    type: 'shipment',
    link: '/dashboard/shipments',
  });

  return { shipment, invoice, payment };
}

export function updateShipmentStatus(
  shipmentId: string,
  status: ShipmentStatus,
  options?: { description?: string; location?: string; estimatedDelivery?: string },
): Shipment | undefined {
  const shipments = getAllShipments();
  const idx = shipments.findIndex((s) => s.id === shipmentId);
  if (idx === -1) return undefined;
  const shipment = shipments[idx];
  const timestamp = nowIso();
  const event: TrackingEvent = {
    id: generateId('evt'),
    shipmentId,
    status,
    title: SHIPMENT_STATUS_LABELS[status],
    description: options?.description || `Shipment status updated to ${SHIPMENT_STATUS_LABELS[status]}.`,
    location: options?.location || `${shipment.sender.city}, ${shipment.sender.state}`,
    timestamp,
  };
  const updated: Shipment = {
    ...shipment,
    status,
    updatedAt: timestamp,
    estimatedDelivery: options?.estimatedDelivery ?? shipment.estimatedDelivery,
    events: [...shipment.events, event],
  };
  shipments[idx] = updated;
  saveShipments(shipments);

  createNotification({
    userId: shipment.customerId,
    title: `Shipment ${SHIPMENT_STATUS_LABELS[status].toLowerCase()}`,
    message: `${shipment.trackingNumber}: ${event.description}`,
    type: 'shipment',
    link: '/dashboard/shipments',
  });

  return updated;
}

export function updateShipmentDetails(
  shipmentId: string,
  patch: Partial<Pick<Shipment, 'sender' | 'receiver' | 'package' | 'shippingMethod' | 'pickupPreference' | 'deliveryPreference' | 'estimatedDelivery' | 'paymentStatus' | 'amount'>>,
): Shipment | undefined {
  const shipments = getAllShipments();
  const idx = shipments.findIndex((s) => s.id === shipmentId);
  if (idx === -1) return undefined;
  const updated: Shipment = {
    ...shipments[idx],
    ...patch,
    updatedAt: nowIso(),
  };
  shipments[idx] = updated;
  saveShipments(shipments);
  return updated;
}

export function assignTrackingNumber(shipmentId: string, trackingNumber: string): Shipment | undefined {
  // Legacy/internal reference update only. Carrier tracking should use issueCarrierTracking().
  const shipments = getAllShipments();
  const idx = shipments.findIndex((s) => s.id === shipmentId);
  if (idx === -1) return undefined;
  const updated = { ...shipments[idx], trackingNumber: trackingNumber.trim().toUpperCase(), updatedAt: nowIso() };
  shipments[idx] = updated;
  saveShipments(shipments);
  return updated;
}

export interface IssueTrackingInput {
  shipmentId: string;
  carrierId: string;
  carrierName: string;
  carrierTrackingNumber: string;
  sendEmail?: boolean;
}

export function issueCarrierTracking(input: IssueTrackingInput): { shipment?: Shipment; error?: string } {
  const shipments = getAllShipments();
  const idx = shipments.findIndex((s) => s.id === input.shipmentId);
  if (idx === -1) return { error: 'Shipment not found.' };
  const shipment = shipments[idx];

  if (shipment.paymentStatus !== 'paid') {
    return { error: 'Carrier tracking can only be issued after payment has been verified as paid.' };
  }
  const allowedShipmentStatuses: Shipment['status'][] = ['payment_confirmed', 'processing', 'ready_for_dispatch', 'dispatched', 'in_transit', 'out_for_delivery', 'delivered'];
  if (!allowedShipmentStatuses.includes(shipment.status)) {
    return { error: 'Shipment must be confirmed/processing before tracking is issued.' };
  }
  const trackingNo = input.carrierTrackingNumber.trim();
  if (!trackingNo) return { error: 'Carrier tracking number is required.' };

  const timestamp = nowIso();
  const event: TrackingEvent = {
    id: generateId('evt'),
    shipmentId: shipment.id,
    status: shipment.status,
    title: 'Tracking number issued',
    description: `Carrier tracking was issued (${input.carrierName}: ${trackingNo}).`,
    location: `${shipment.sender.city}, ${shipment.sender.state}`,
    timestamp,
  };

  const updated: Shipment = {
    ...shipment,
    carrierId: input.carrierId,
    carrierName: input.carrierName,
    carrierTrackingNumber: trackingNo,
    trackingIssuanceStatus: input.sendEmail ? 'email_pending' : 'issued',
    trackingIssuedAt: timestamp,
    trackingEmailStatus: input.sendEmail ? 'pending' : (shipment.trackingEmailStatus || 'not_sent'),
    updatedAt: timestamp,
    events: [...shipment.events, event],
  };
  shipments[idx] = updated;
  saveShipments(shipments);

  createNotification({
    userId: shipment.customerId,
    title: 'Tracking number issued',
    message: `Your carrier tracking number for ${shipment.bookingReference} has been issued: ${input.carrierName} ${trackingNo}.`,
    type: 'shipment',
    link: '/dashboard/shipments',
  });

  // Demo email "sending": record as sent in demo mode only when explicitly requested.
  if (input.sendEmail) {
    const after = getAllShipments();
    const i2 = after.findIndex((s) => s.id === shipment.id);
    if (i2 !== -1) {
      const sentAt = nowIso();
      after[i2] = {
        ...after[i2],
        trackingIssuanceStatus: 'email_sent',
        trackingEmailStatus: 'sent',
        trackingEmailSentAt: sentAt,
        updatedAt: sentAt,
      };
      saveShipments(after);
      createNotification({
        userId: shipment.customerId,
        title: 'Tracking email sent (demo)',
        message: `Tracking details for ${shipment.bookingReference} were marked as emailed in demo mode. In production, email is sent by a server-side provider.`,
        type: 'system',
        link: '/dashboard/shipments',
      });
      return { shipment: after[i2] };
    }
  }

  return { shipment: updated };
}

export function markTrackingEmailFailed(shipmentId: string, reason: string): Shipment | undefined {
  const shipments = getAllShipments();
  const idx = shipments.findIndex((s) => s.id === shipmentId);
  if (idx === -1) return undefined;
  const updated: Shipment = {
    ...shipments[idx],
    trackingIssuanceStatus: 'email_failed',
    trackingEmailStatus: 'failed',
    updatedAt: nowIso(),
  };
  shipments[idx] = updated;
  saveShipments(shipments);
  createNotification({
    userId: updated.customerId,
    title: 'Tracking email failed',
    message: `Tracking email for ${updated.bookingReference} could not be sent. ${reason}`,
    type: 'system',
    link: '/dashboard/shipments',
  });
  return updated;
}

export function getShipmentStats(shipments: Shipment[]) {
  const total = shipments.length;
  const active = shipments.filter((s) =>
    ['payment_confirmed', 'processing', 'dispatched', 'in_transit', 'out_for_delivery'].includes(s.status),
  ).length;
  const delivered = shipments.filter((s) => s.status === 'delivered').length;
  const pending = shipments.filter((s) => s.status === 'awaiting_payment').length;
  const cancelled = shipments.filter((s) => s.status === 'cancelled').length;
  return { total, active, delivered, pending, cancelled };
}
