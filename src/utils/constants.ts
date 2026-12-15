import type { PaymentStatus, ShipmentStatus, TrackingIssuanceStatus } from '@/types';

export const SHIPMENT_STATUS_ORDER: ShipmentStatus[] = [
  'awaiting_payment',
  'payment_confirmed',
  'processing',
  'ready_for_dispatch',
  'dispatched',
  'in_transit',
  'out_for_delivery',
  'delivered',
];

export const SHIPMENT_STATUS_LABELS: Record<ShipmentStatus, string> = {
  awaiting_payment: 'Awaiting Payment',
  payment_confirmed: 'Payment Confirmed',
  processing: 'Processing',
  ready_for_dispatch: 'Ready for Dispatch',
  dispatched: 'Dispatched',
  in_transit: 'In Transit',
  out_for_delivery: 'Out for Delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

export const SHIPMENT_STATUS_DESCRIPTIONS: Record<ShipmentStatus, string> = {
  awaiting_payment: 'Booking received. Payment confirmation is required before processing.',
  payment_confirmed: 'Payment has been confirmed. Your shipment will move to processing.',
  processing: 'Shipment is being prepared, documented, and readied for dispatch.',
  ready_for_dispatch: 'Shipment is ready and awaiting handover to the carrier.',
  dispatched: 'Shipment has been handed over to the carrier for onward movement.',
  in_transit: 'Shipment is in transit. Updates depend on carrier scans.',
  out_for_delivery: 'Shipment is with the destination delivery partner for final delivery.',
  delivered: 'Shipment has been delivered.',
  cancelled: 'This shipment has been cancelled.',
};

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  unpaid: 'Unpaid',
  payment_pending: 'Payment Pending',
  paid: 'Paid',
  payment_failed: 'Payment Failed',
  refund_pending: 'Refund Pending',
  refunded: 'Refunded',
};

export const TRACKING_ISSUANCE_LABELS: Record<TrackingIssuanceStatus, string> = {
  not_issued: 'Not Issued',
  processing: 'Processing',
  issued: 'Issued',
  email_pending: 'Email Pending',
  email_sent: 'Email Sent',
  email_failed: 'Email Failed',
};

export const NIGERIAN_STATES = [
  'Abia','Adamawa','Akwa Ibom','Anambra','Bauchi','Bayelsa','Benue','Borno',
  'Cross River','Delta','Ebonyi','Edo','Ekiti','Enugu','FCT - Abuja','Gombe',
  'Imo','Jigawa','Kaduna','Kano','Katsina','Kebbi','Kogi','Kwara','Lagos',
  'Nasarawa','Niger','Ogun','Ondo','Osun','Oyo','Plateau','Rivers','Sokoto',
  'Taraba','Yobe','Zamfara',
];

export const PACKAGE_CATEGORIES = [
  'Documents',
  'Clothing & Accessories',
  'Electronics',
  'Food & Groceries (Non-perishable)',
  'Health & Personal Care',
  'Home & Household',
  'Business Supplies',
  'Fragile Items',
  'Other',
];

export const WEIGHT_RANGES = [
  { label: '0 – 1 kg', value: '0-1', maxKg: 1 },
  { label: '1 – 5 kg', value: '1-5', maxKg: 5 },
  { label: '5 – 10 kg', value: '5-10', maxKg: 10 },
  { label: '10 – 20 kg', value: '10-20', maxKg: 20 },
  { label: '20 – 50 kg', value: '20-50', maxKg: 50 },
  { label: '50+ kg (contact us)', value: '50+', maxKg: 100 },
];
