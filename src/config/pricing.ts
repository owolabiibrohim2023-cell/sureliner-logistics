import type { PricingConfig, ServiceConfig } from '@/types';

/**
 * EDITABLE PRICING CONFIGURATION
 * --------------------------------
 * Update these values with actual Sureliner Logistics pricing.
 * The booking flow uses this config to calculate estimates when enabled.
 * Set `pricingEnabled` to true only after confirming real prices.
 */
export const pricingSettings = {
  pricingEnabled: false, // Set to true when real prices are configured
  currency: 'NGN',
  currencySymbol: '₦',
  pricingNote:
    'Shipping costs are confirmed by Sureliner Logistics during booking review. You will receive a confirmed invoice before payment where required.',
};

export const shippingMethods: PricingConfig[] = [
  {
    id: 'international-express',
    name: 'Express Delivery',
    description: 'Priority international delivery for time-sensitive parcels. Final timing depends on destination and carrier.',
    basePrice: 0, // Configure with actual price
    perKg: 0, // Configure with actual price
    active: true,
  },
  {
    id: 'international-cargo',
    name: 'Cargo Delivery',
    description: 'Suitable for heavier or bulk shipments. Pricing and transit depend on destination, weight, and carrier.',
    basePrice: 0, // Configure with actual price
    perKg: 0, // Configure with actual price
    active: true,
  },
  {
    id: 'import-service',
    name: 'Import Shipping',
    description: 'Inbound international shipping to Nigeria. Availability and pricing confirmed per request.',
    basePrice: 0, // Configure with actual price
    perKg: 0, // Configure with actual price
    active: true,
  },
  {
    id: 'export-service',
    name: 'Export Shipping',
    description: 'Outbound international shipping from Nigeria. Availability and pricing confirmed per request.',
    basePrice: 0, // Configure with actual price
    perKg: 0, // Configure with actual price
    active: true,
  },
];

export const serviceCatalog: ServiceConfig[] = [
  {
    id: 'international-shipping',
    name: 'International Shipping',
    description:
      'Reliable international shipping services for parcels and cargo, subject to destination and service availability.',
    icon: 'Globe',
    active: true,
  },
  {
    id: 'express-cargo',
    name: 'Express & Cargo Delivery',
    description:
      'Flexible options for express parcels and cargo shipments, with handling tailored to your shipment needs.',
    icon: 'Plane',
    active: true,
  },
  {
    id: 'import-export',
    name: 'Import & Export Shipping',
    description:
      'Support for both inbound and outbound international shipments, with clear booking and processing workflows.',
    icon: 'ArrowLeftRight',
    active: true,
  },
  {
    id: 'secure-handling',
    name: 'Safe & Secure Handling',
    description:
      'Careful shipment handling and clear process visibility from booking through processing and dispatch.',
    icon: 'ShieldCheck',
    active: true,
  },
  {
    id: 'doorstep-delivery',
    name: 'Doorstep Delivery',
    description:
      'Convenient delivery options where available, with destination and carrier-dependent coverage.',
    icon: 'Home',
    active: true,
  },
  {
    id: 'tracking-support',
    name: 'Shipment Tracking & Support',
    description:
      'Track issued shipments through official carrier portals and get support from the Sureliner team when you need help.',
    icon: 'Radar',
    active: true,
  },
];

export function calculateEstimate(
  methodId: string,
  weightKg: number,
  quantity: number,
): { available: boolean; amount: number; note: string } {
  const method = shippingMethods.find((m) => m.id === methodId);
  if (!pricingSettings.pricingEnabled || !method || (method.basePrice === 0 && method.perKg === 0)) {
    return {
      available: false,
      amount: 0,
      note: pricingSettings.pricingNote,
    };
  }
  const amount = (method.basePrice + method.perKg * Math.max(0, weightKg)) * Math.max(1, quantity);
  return { available: true, amount, note: 'Estimate based on configured pricing. Final amount may vary.' };
}
