export type UserRole = 'customer' | 'admin';

export type PaymentStatus =
  | 'unpaid'
  | 'payment_pending'
  | 'paid'
  | 'payment_failed'
  | 'refund_pending'
  | 'refunded';

export type ShipmentStatus =
  | 'awaiting_payment'
  | 'payment_confirmed'
  | 'processing'
  | 'ready_for_dispatch'
  | 'dispatched'
  | 'in_transit'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled';

export type TrackingIssuanceStatus =
  | 'not_issued'
  | 'processing'
  | 'issued'
  | 'email_pending'
  | 'email_sent'
  | 'email_failed';

export type PaymentMethod = 'card' | 'bank_transfer' | 'ussd' | 'cash' | 'other';

export interface User {
  uid: string;
  fullName: string;
  email: string;
  phone: string;
  role: UserRole;
  createdAt: string;
  photoURL?: string;
  address?: string;
}

export interface Address {
  fullName: string;
  phone: string;
  email?: string;
  address: string;
  city: string;
  state: string;
  country: string;
}

export interface PackageDetails {
  description: string;
  category: string;
  weight: string;
  quantity: number;
  dimensions?: string;
  declaredValue?: string;
  specialInstructions?: string;
}

export interface TrackingEvent {
  id: string;
  shipmentId: string;
  status: ShipmentStatus;
  title: string;
  description: string;
  location: string;
  timestamp: string;
  createdBy?: string;
}

export interface TermsAcceptance {
  accepted: boolean;
  acceptedAt: string | null;
  version: string;
  termsUrl: string;
  privacyUrl: string;
  acceptedFrom?: 'booking' | 'payment' | 'signup';
}

export interface Shipment {
  id: string;
  trackingNumber: string; // Internal Sureliner tracking/reference ID (not a carrier number)
  bookingReference: string; // Internal booking reference
  customerId: string;
  sender: Address;
  receiver: Address;
  package: PackageDetails;
  shippingMethod: string;
  pickupPreference: 'pickup' | 'dropoff';
  deliveryPreference: 'door_delivery' | 'pickup_point';
  status: ShipmentStatus; // Shipment status
  carrierId?: string | null;
  carrierName?: string | null;
  carrierTrackingNumber?: string | null; // Actual carrier tracking number (issued by admin after verification/processing)
  trackingIssuanceStatus: TrackingIssuanceStatus;
  trackingIssuedAt?: string | null;
  trackingEmailStatus?: 'not_sent' | 'pending' | 'sent' | 'failed';
  trackingEmailSentAt?: string | null;
  estimatedDelivery?: string;
  amount?: number;
  currency?: string;
  paymentStatus: PaymentStatus;
  paymentReference?: string;
  paidAt?: string | null;
  termsAcceptance?: TermsAcceptance;
  createdAt: string;
  updatedAt: string;
  events: TrackingEvent[];
}

export interface PaymentRecord {
  id: string;
  customerId: string;
  customerName: string;
  shipmentId: string;
  bookingReference: string;
  invoiceReference: string;
  amount: number;
  currency: string;
  status: PaymentStatus;
  paymentMethod: PaymentMethod | null;
  paystackReference?: string;
  paystackTransactionId?: string;
  verifiedAt?: string | null;
  verificationSource?: 'demo' | 'paystack_webhook' | 'paystack_verify' | 'manual_admin';
  description: string;
  createdAt: string;
  paidAt?: string;
}

export interface Invoice {
  id: string;
  invoiceReference: string;
  customerId: string;
  customerName: string;
  shipmentId: string;
  bookingReference: string;
  amount: number;
  currency: string;
  paymentStatus: PaymentStatus;
  dueDate: string;
  createdAt: string;
  items: { label: string; amount: number }[];
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  read: boolean;
  type: 'shipment' | 'payment' | 'system';
  createdAt: string;
  link?: string;
}

export interface BookingFormData {
  sender: Address;
  receiver: Address;
  package: PackageDetails;
  shippingMethod: string;
  pickupPreference: 'pickup' | 'dropoff';
  deliveryPreference: 'door_delivery' | 'pickup_point';
  termsAccepted: boolean;
}

export interface ContactFormData {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}

export interface ServiceConfig {
  id: string;
  name: string;
  description: string;
  icon: string;
  active: boolean;
}

export interface PricingConfig {
  id: string;
  name: string;
  description: string;
  basePrice: number;
  perKg: number;
  active: boolean;
}
