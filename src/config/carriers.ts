export interface CarrierConfig {
  id: string;
  name: string;
  shortName: string;
  type: 'international' | 'postal' | 'regional' | 'freight';
  trackingUrlTemplate: string; // use {trackingNumber} placeholder
  homepageUrl: string;
  supportsAutoFill: boolean;
  active: boolean;
  note?: string;
}

/**
 * OFFICIAL CARRIER TRACKING CONFIG
 * --------------------------------
 * Sureliner does not provide live carrier scan data itself.
 * This config builds links to official carrier tracking pages.
 * Do NOT claim API integration or official partnership unless confirmed.
 *
 * URL templates use {trackingNumber} as a placeholder.
 */
export const carriers: CarrierConfig[] = [
  {
    id: 'dhl',
    name: 'DHL',
    shortName: 'DHL',
    type: 'international',
    trackingUrlTemplate: 'https://www.dhl.com/global-en/home/tracking.html?tracking-id={trackingNumber}',
    homepageUrl: 'https://www.dhl.com/global-en/home/tracking.html',
    supportsAutoFill: true,
    active: true,
  },
  {
    id: 'fedex',
    name: 'FedEx',
    shortName: 'FedEx',
    type: 'international',
    trackingUrlTemplate: 'https://www.fedex.com/fedextrack/?trknbr={trackingNumber}',
    homepageUrl: 'https://www.fedex.com/fedextrack/',
    supportsAutoFill: true,
    active: true,
  },
  {
    id: 'ups',
    name: 'UPS',
    shortName: 'UPS',
    type: 'international',
    trackingUrlTemplate: 'https://www.ups.com/track?tracknum={trackingNumber}',
    homepageUrl: 'https://www.ups.com/track',
    supportsAutoFill: true,
    active: true,
  },
  {
    id: 'usps',
    name: 'USPS',
    shortName: 'USPS',
    type: 'postal',
    trackingUrlTemplate: 'https://tools.usps.com/go/TrackConfirmAction?tLabels={trackingNumber}',
    homepageUrl: 'https://tools.usps.com/go/TrackConfirmAction_input',
    supportsAutoFill: true,
    active: true,
  },
  {
    id: 'royal-mail',
    name: 'Royal Mail',
    shortName: 'Royal Mail',
    type: 'postal',
    trackingUrlTemplate: 'https://www.royalmail.com/track-your-item#/tracking-results/{trackingNumber}',
    homepageUrl: 'https://www.royalmail.com/track-your-item',
    supportsAutoFill: true,
    active: true,
  },
  {
    id: 'parcelforce',
    name: 'Parcelforce',
    shortName: 'Parcelforce',
    type: 'postal',
    trackingUrlTemplate: 'https://www.parcelforce.com/track-trace?trackNumber={trackingNumber}',
    homepageUrl: 'https://www.parcelforce.com/track-trace',
    supportsAutoFill: true,
    active: true,
  },
  {
    id: 'dpd',
    name: 'DPD',
    shortName: 'DPD',
    type: 'international',
    trackingUrlTemplate: 'https://www.dpd.co.uk/apps/tracking/?reference={trackingNumber}&searchCriteria=trackingNumber&postcode=',
    homepageUrl: 'https://www.dpd.co.uk/apps/tracking/',
    supportsAutoFill: true,
    active: true,
  },
  {
    id: 'gls',
    name: 'GLS',
    shortName: 'GLS',
    type: 'international',
    trackingUrlTemplate: 'https://gls-group.eu/track/{trackingNumber}',
    homepageUrl: 'https://gls-group.eu/EU/en/parcel-tracking',
    supportsAutoFill: true,
    active: true,
  },
  {
    id: 'aramex',
    name: 'Aramex',
    shortName: 'Aramex',
    type: 'international',
    trackingUrlTemplate: 'https://www.aramex.com/track/results?ShipmentNumber={trackingNumber}',
    homepageUrl: 'https://www.aramex.com/track',
    supportsAutoFill: true,
    active: true,
  },
  {
    id: 'maersk',
    name: 'Maersk',
    shortName: 'Maersk',
    type: 'freight',
    trackingUrlTemplate: 'https://www.maersk.com/tracking/{trackingNumber}',
    homepageUrl: 'https://www.maersk.com/tracking',
    supportsAutoFill: true,
    active: true,
    note: 'For container/freight shipments.',
  },
  {
    id: 'msc',
    name: 'MSC',
    shortName: 'MSC',
    type: 'freight',
    trackingUrlTemplate: 'https://www.msc.com/en/track-a-shipment?agencyPath=gbr&trackingNumber={trackingNumber}',
    homepageUrl: 'https://www.msc.com/en/track-a-shipment',
    supportsAutoFill: true,
    active: true,
    note: 'For container/freight shipments.',
  },
  {
    id: 'posta-romana',
    name: 'Poșta Română',
    shortName: 'Poșta Română',
    type: 'postal',
    trackingUrlTemplate: 'https://www.posta-romana.ro/urmărire-colet.html?trackingNumber={trackingNumber}',
    homepageUrl: 'https://www.posta-romana.ro/track-trace.html',
    supportsAutoFill: false,
    active: true,
    note: 'Use the official tracking page and enter your tracking number manually if it is not pre-filled.',
  },
  {
    id: 'cargus',
    name: 'Cargus',
    shortName: 'Cargus',
    type: 'regional',
    trackingUrlTemplate: 'https://www.cargus.ro/urmareste-coletul/?t={trackingNumber}',
    homepageUrl: 'https://www.cargus.ro/urmareste-coletul/',
    supportsAutoFill: true,
    active: true,
  },
  {
    id: 'sameday',
    name: 'Sameday',
    shortName: 'Sameday',
    type: 'regional',
    trackingUrlTemplate: 'https://sameday.ro/awb-tracking/?awb={trackingNumber}',
    homepageUrl: 'https://sameday.ro/awb-tracking/',
    supportsAutoFill: true,
    active: true,
  },
];

export const FALLBACK_TRACKER = {
  id: '17track',
  name: '17TRACK',
  shortName: '17TRACK',
  homepageUrl: 'https://www.17track.net/en',
  trackingUrlTemplate: 'https://www.17track.net/en?nums={trackingNumber}',
  note: 'Use this universal tracker when your carrier is not listed. Sureliner is not affiliated with 17TRACK.',
};

export function getCarrierById(id: string): CarrierConfig | undefined {
  return carriers.find((c) => c.id === id);
}

export function getActiveCarriers(): CarrierConfig[] {
  return carriers.filter((c) => c.active);
}

export function buildCarrierTrackingUrl(
  carrierId: string,
  trackingNumber: string,
): { url: string; carrierName: string; supportsAutoFill: boolean; isFallback: boolean } | null {
  const trimmed = trackingNumber.trim();
  if (!trimmed) return null;
  const encoded = encodeURIComponent(trimmed);

  if (carrierId === FALLBACK_TRACKER.id) {
    return {
      url: FALLBACK_TRACKER.trackingUrlTemplate.replace('{trackingNumber}', encoded),
      carrierName: FALLBACK_TRACKER.name,
      supportsAutoFill: true,
      isFallback: true,
    };
  }

  const carrier = getCarrierById(carrierId);
  if (!carrier) return null;

  // For carriers that don't support reliable auto-fill, return homepage.
  const url = carrier.supportsAutoFill
    ? carrier.trackingUrlTemplate.replace('{trackingNumber}', encoded)
    : carrier.homepageUrl;

  return {
    url,
    carrierName: carrier.name,
    supportsAutoFill: carrier.supportsAutoFill,
    isFallback: false,
  };
}
