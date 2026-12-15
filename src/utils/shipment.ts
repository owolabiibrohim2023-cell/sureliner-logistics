import type { ShipmentStatus, PaymentStatus } from '@/types';
import { SHIPMENT_STATUS_ORDER } from './constants';

export function getStatusIndex(status: ShipmentStatus): number {
  return SHIPMENT_STATUS_ORDER.indexOf(status);
}

export function isStatusCompleted(status: ShipmentStatus, current: ShipmentStatus): boolean {
  if (current === 'cancelled') return false;
  const statusIdx = getStatusIndex(status);
  const currentIdx = getStatusIndex(current);
  if (statusIdx === -1 || currentIdx === -1) return false;
  return statusIdx < currentIdx;
}

export function isStatusCurrent(status: ShipmentStatus, current: ShipmentStatus): boolean {
  return status === current;
}

export function normalizeShipmentStatus(status: string): ShipmentStatus {
  const map: Record<string, ShipmentStatus> = {
    pending: 'awaiting_payment',
    confirmed: 'payment_confirmed',
    picked_up: 'dispatched',
  };
  return (map[status] as ShipmentStatus) || (status as ShipmentStatus);
}

export function normalizePaymentStatus(status: string): PaymentStatus {
  const map: Record<string, PaymentStatus> = {
    pending: 'payment_pending',
    failed: 'payment_failed',
  };
  return (map[status] as PaymentStatus) || (status as PaymentStatus);
}

export function statusTone(status: ShipmentStatus): 'neutral' | 'info' | 'warning' | 'success' | 'danger' {
  const s = normalizeShipmentStatus(status);
  switch (s) {
    case 'awaiting_payment':
      return 'neutral';
    case 'payment_confirmed':
    case 'processing':
    case 'ready_for_dispatch':
      return 'info';
    case 'dispatched':
    case 'in_transit':
    case 'out_for_delivery':
      return 'warning';
    case 'delivered':
      return 'success';
    case 'cancelled':
      return 'danger';
    default:
      return 'neutral';
  }
}

export function paymentTone(status: PaymentStatus): 'neutral' | 'info' | 'warning' | 'success' | 'danger' {
  const s = normalizePaymentStatus(status);
  switch (s) {
    case 'unpaid':
      return 'neutral';
    case 'payment_pending':
    case 'refund_pending':
      return 'warning';
    case 'paid':
      return 'success';
    case 'payment_failed':
      return 'danger';
    case 'refunded':
      return 'info';
    default:
      return 'neutral';
  }
}
