import type { Shipment, PaymentRecord, Invoice, ShipmentStatus, User } from '@/types';
import { loadFromStorage, saveToStorage } from './storage';
import { getAllShipments, getAllPayments, getAllInvoices, getAllNotifications } from './shipmentService';
import { seedShipments } from './mockData';

const SHIPMENTS_KEY = 'shipments';
const PAYMENTS_KEY = 'payments';
const INVOICES_KEY = 'invoices';
const USERS_KEY = 'users';

export interface AdminCustomer {
  id: string;
  name: string;
  email: string;
  phone: string;
  shipments: number;
  lastBooking: string;
}

export function getAdminCustomers(): AdminCustomer[] {
  const shipments = getAllShipments();
  // Also include any registered demo users
  const storedUsers = loadFromStorage<User[]>(USERS_KEY, []);
  const map = new Map<string, AdminCustomer>();

  for (const s of shipments) {
    const existing = map.get(s.customerId);
    if (!existing) {
      map.set(s.customerId, {
        id: s.customerId,
        name: s.sender.fullName,
        email: s.sender.email || '',
        phone: s.sender.phone,
        shipments: 1,
        lastBooking: s.createdAt,
      });
    } else {
      existing.shipments += 1;
      if (s.createdAt > existing.lastBooking) existing.lastBooking = s.createdAt;
      // keep latest contact info
      existing.name = s.sender.fullName;
      existing.email = s.sender.email || existing.email;
      existing.phone = s.sender.phone;
    }
  }

  for (const u of storedUsers) {
    if (u.role === 'admin') continue;
    if (!map.has(u.uid)) {
      map.set(u.uid, {
        id: u.uid,
        name: u.fullName,
        email: u.email,
        phone: u.phone,
        shipments: 0,
        lastBooking: u.createdAt,
      });
    }
  }

  return Array.from(map.values()).sort((a, b) => +new Date(b.lastBooking) - +new Date(a.lastBooking));
}

export function updatePaymentRecord(
  paymentId: string,
  patch: Partial<PaymentRecord>,
  options?: { allowManualPaid?: boolean; actor?: string },
): { payment?: PaymentRecord; error?: string } {
  const payments = getAllPayments();
  const idx = payments.findIndex((p) => p.id === paymentId);
  if (idx === -1) return { error: 'Payment record not found.' };

  // Guard: do not mark as paid without an explicit verified/manual confirmation path.
  if (patch.status === 'paid') {
    const hasVerifiedSource = patch.verificationSource && ['paystack_webhook', 'paystack_verify', 'manual_admin', 'demo'].includes(patch.verificationSource);
    if (!hasVerifiedSource && !options?.allowManualPaid) {
      return { error: 'Cannot mark payment as paid without verification. Use verified Paystack confirmation or an explicit manual admin confirmation.' };
    }
    if (!patch.verificationSource && options?.allowManualPaid) {
      patch.verificationSource = 'manual_admin';
    }
    if (!patch.verifiedAt) patch.verifiedAt = new Date().toISOString();
    if (!patch.paidAt) patch.paidAt = patch.verifiedAt;
  }

  const updated = { ...payments[idx], ...patch };
  payments[idx] = updated;
  saveToStorage(PAYMENTS_KEY, payments);

  // sync invoice/shipment if status changed
  if (patch.status) {
    const invoices = getAllInvoices();
    const invIdx = invoices.findIndex((i) => i.invoiceReference === updated.invoiceReference);
    if (invIdx !== -1) {
      invoices[invIdx] = { ...invoices[invIdx], paymentStatus: patch.status, amount: updated.amount };
      saveToStorage(INVOICES_KEY, invoices);
    }
    const shipments = getAllShipments();
    const shipIdx = shipments.findIndex((s) => s.bookingReference === updated.bookingReference);
    if (shipIdx !== -1) {
      const shipPatch: Partial<Shipment> = {
        paymentStatus: patch.status,
        amount: updated.amount,
        updatedAt: new Date().toISOString(),
      };
      if (patch.status === 'paid') {
        shipPatch.paidAt = updated.paidAt || updated.verifiedAt || new Date().toISOString();
        // Move shipment to payment_confirmed only if it was still awaiting payment
        if (shipments[shipIdx].status === 'awaiting_payment') {
          shipPatch.status = 'payment_confirmed';
        }
      }
      if (patch.status === 'payment_failed') {
        // keep shipment as awaiting_payment unless already progressed
      }
      shipments[shipIdx] = { ...shipments[shipIdx], ...shipPatch };
      saveToStorage(SHIPMENTS_KEY, shipments);
    }
  }
  return { payment: updated };
}

export function updateInvoiceRecord(invoiceId: string, patch: Partial<Invoice>): Invoice | undefined {
  const invoices = getAllInvoices();
  const idx = invoices.findIndex((i) => i.id === invoiceId);
  if (idx === -1) return undefined;
  const updated = { ...invoices[idx], ...patch };
  invoices[idx] = updated;
  saveToStorage(INVOICES_KEY, invoices);
  return updated;
}

export function createInvoiceRecord(input: Omit<Invoice, 'id' | 'createdAt'>): Invoice {
  const invoices = getAllInvoices();
  const invoice: Invoice = {
    ...input,
    id: `inv-${Date.now().toString(36)}`,
    createdAt: new Date().toISOString(),
  };
  saveToStorage(INVOICES_KEY, [invoice, ...invoices]);
  return invoice;
}

export function getDashboardStats() {
  const shipments = getAllShipments();
  const payments = getAllPayments();
  const invoices = getAllInvoices();
  const totalShipments = shipments.length;
  const pendingShipments = shipments.filter((s) => s.status === 'awaiting_payment').length;
  const inTransit = shipments.filter((s) => ['dispatched', 'in_transit', 'out_for_delivery'].includes(s.status)).length;
  const delivered = shipments.filter((s) => s.status === 'delivered').length;
  const unpaidPayments = payments.filter((p) => p.status === 'unpaid' || p.status === 'payment_pending').length;
  const totalCustomers = new Set(shipments.map((s) => s.customerId)).size;
  return { totalShipments, pendingShipments, inTransit, delivered, unpaidPayments, totalCustomers, totalPayments: payments.length, totalInvoices: invoices.length };
}

export function resetDemoData(): void {
  if (typeof window === 'undefined') return;
  const keys = ['shipments', 'payments', 'invoices', 'notifications', 'users', 'session'];
  keys.forEach((k) => window.localStorage.removeItem(`sureliner_${k}`));
}
