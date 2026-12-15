import { serviceCatalog as defaultServices, shippingMethods as defaultPricing, pricingSettings as defaultPricingSettings } from '@/config/pricing';
import type { PricingConfig, ServiceConfig } from '@/types';
import { loadFromStorage, saveToStorage } from './storage';

const SERVICES_KEY = 'services_config';
const PRICING_KEY = 'pricing_config';
const PRICING_SETTINGS_KEY = 'pricing_settings';

export function getServicesConfig(): ServiceConfig[] {
  return loadFromStorage<ServiceConfig[]>(SERVICES_KEY, defaultServices);
}

export function saveServicesConfig(services: ServiceConfig[]): void {
  saveToStorage(SERVICES_KEY, services);
}

export function getPricingConfig(): PricingConfig[] {
  return loadFromStorage<PricingConfig[]>(PRICING_KEY, defaultPricing);
}

export function savePricingConfig(items: PricingConfig[]): void {
  saveToStorage(PRICING_KEY, items);
}

export interface PricingSettings {
  pricingEnabled: boolean;
  currency: string;
  currencySymbol: string;
  pricingNote: string;
}

export function getPricingSettings(): PricingSettings {
  return loadFromStorage<PricingSettings>(PRICING_SETTINGS_KEY, defaultPricingSettings);
}

export function savePricingSettings(settings: PricingSettings): void {
  saveToStorage(PRICING_SETTINGS_KEY, settings);
}
