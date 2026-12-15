import { useMemo, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, ExternalLink, Info, ShieldCheck, Package, ArrowRight } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { Button, LinkButton } from '@/components/common/Button';
import { useAuth } from '@/context/AuthContext';
import { carriers, FALLBACK_TRACKER, buildCarrierTrackingUrl } from '@/config/carriers';
import { getAllShipments } from '@/services/shipmentService';
import { TrackingTimeline } from '@/components/shipment/TrackingTimeline';
import { ShipmentStatusBadge, PaymentStatusBadge, Badge } from '@/components/common/Badge';
import { TRACKING_ISSUANCE_LABELS } from '@/utils/constants';
import { formatDate } from '@/utils/format';

export function TrackingPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, isAuthenticated, isAdmin } = useAuth();
  const [carrierId, setCarrierId] = useState(searchParams.get('carrier') || '');
  const [trackingNumber, setTrackingNumber] = useState(searchParams.get('tn') || '');
  const [error, setError] = useState('');
  const [openedUrl, setOpenedUrl] = useState<string | null>(null);
  const [matchedShipmentId, setMatchedShipmentId] = useState<string | null>(null);
  const [lookupDone, setLookupDone] = useState(false);

  const allShipments = useMemo(() => getAllShipments(), [lookupDone]);

  const matchedShipment = useMemo(() => {
    const tn = trackingNumber.trim().toLowerCase();
    if (!tn) return null;
    // Match by carrier tracking number (issued) or internal tracking/booking reference.
    return allShipments.find((s) => {
      const carrierMatch = s.carrierTrackingNumber?.trim().toLowerCase() === tn;
      const internalMatch = s.trackingNumber.trim().toLowerCase() === tn || s.bookingReference.trim().toLowerCase() === tn;
      return carrierMatch || internalMatch;
    }) || null;
  }, [allShipments, trackingNumber]);

  const canViewInternal = useMemo(() => {
    if (!matchedShipment) return false;
    if (isAdmin) return true;
    if (isAuthenticated && user && matchedShipment.customerId === user.uid) return true;
    return false;
  }, [matchedShipment, isAdmin, isAuthenticated, user]);

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setOpenedUrl(null);
    setMatchedShipmentId(null);
    setLookupDone(false);

    const tn = trackingNumber.trim();
    if (!carrierId) {
      setError('Please select a shipping carrier.');
      return;
    }
    if (!tn) {
      setError('Please enter a tracking number.');
      return;
    }
    if (tn.length < 5) {
      setError('The tracking number looks too short. Please check and try again.');
      return;
    }

    const built = buildCarrierTrackingUrl(carrierId, tn);
    if (!built) {
      setError('Could not build a tracking link for the selected carrier. Please try again.');
      return;
    }

    // Update URL params for shareability (no sensitive data beyond what user typed)
    setSearchParams({ carrier: carrierId, tn });

    // Safety/access rule:
    // - We can always open the official carrier tracking page (it's the carrier's own site; no internal Sureliner data leak).
    // - Internal shipment details (timeline, customer info) are only shown when the logged-in user owns the shipment or is admin.
    // - If a matching internal record exists but tracking was not issued, we block and explain.
    const match = allShipments.find((s) => {
      const carrierMatch = s.carrierTrackingNumber?.trim().toLowerCase() === tn.toLowerCase();
      const internalMatch = s.trackingNumber.trim().toLowerCase() === tn.toLowerCase() || s.bookingReference.trim().toLowerCase() === tn.toLowerCase();
      return carrierMatch || internalMatch;
    });

    if (match) {
      // If they entered an internal ref and tracking isn't issued yet, don't pretend there's carrier tracking.
      const enteredInternal = match.trackingNumber.trim().toLowerCase() === tn.toLowerCase() || match.bookingReference.trim().toLowerCase() === tn.toLowerCase();
      const enteredCarrierNumber = match.carrierTrackingNumber?.trim().toLowerCase() === tn.toLowerCase();
      if (enteredInternal && !enteredCarrierNumber && match.trackingIssuanceStatus === 'not_issued') {
        setMatchedShipmentId(match.id);
        setLookupDone(true);
        setError('This booking exists, but the carrier tracking number has not been issued yet. Tracking is issued after payment confirmation and shipment processing.');
        return;
      }
      // If a carrier is assigned and the user picked a different carrier than the one issued, warn (but still allow opening the selected carrier page).
      if (match.carrierId && match.carrierId !== carrierId && carrierId !== FALLBACK_TRACKER.id) {
        // allow, but we'll show a note below
      }
      setMatchedShipmentId(match.id);
    }

    setOpenedUrl(built.url);
    setLookupDone(true);
    window.open(built.url, '_blank', 'noopener,noreferrer');
  };

  const selectedCarrier = carriers.find((c) => c.id === carrierId);
  const matchedShipmentForDisplay = matchedShipmentId ? allShipments.find((s) => s.id === matchedShipmentId) || null : (canViewInternal ? matchedShipment : null);

  return (
    <div className="page-enter">
      <PageHeader
        eyebrow="Track Shipment"
        title="Track your shipment."
        description="Select the carrier and enter your tracking number to open the official carrier tracking page. Sureliner issues carrier tracking numbers after payment confirmation and shipment processing."
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Track Shipment' }]}
      />

      <section className="section-pad bg-surface">
        <div className="container-page">
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="rounded-2xl border border-line bg-white p-6 sm:p-8">
                <h2 className="text-lg font-bold text-ink">Carrier tracking portal</h2>
                <p className="mt-1 text-sm text-muted">Enter the carrier and tracking number you received from Sureliner.</p>

                <form onSubmit={handleTrack} className="mt-6 space-y-4">
                  <div>
                    <label htmlFor="carrier" className="block text-sm font-medium text-ink">Shipping carrier <span className="text-red-500">*</span></label>
                    <select
                      id="carrier"
                      value={carrierId}
                      onChange={(e) => setCarrierId(e.target.value)}
                      className="mt-2 h-12 w-full rounded-xl border border-line bg-white px-4 text-sm text-ink focus:border-teal focus:ring-2 focus:ring-teal/20 focus:outline-none"
                    >
                      <option value="">Select a carrier</option>
                      {carriers.filter((c) => c.active).map((c) => (
                        <option key={c.id} value={c.id}>{c.name}{c.type === 'freight' ? ' (Freight / Container)' : ''}</option>
                      ))}
                      <option value={FALLBACK_TRACKER.id}>{FALLBACK_TRACKER.name} (Universal tracker)</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="trackingNumber" className="block text-sm font-medium text-ink">Tracking number <span className="text-red-500">*</span></label>
                    <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:gap-0">
                      <div className="relative flex-1">
                        <Search className="pointer-events-none absolute top-1/2 left-4 h-[18px] w-[18px] -translate-y-1/2 text-slate-400" />
                        <input
                          id="trackingNumber"
                          type="text"
                          value={trackingNumber}
                          onChange={(e) => setTrackingNumber(e.target.value)}
                          placeholder="Enter carrier tracking number"
                          className="h-12 w-full rounded-xl border border-line bg-white py-3 pr-4 pl-11 text-sm text-ink placeholder:text-slate-400 focus:border-teal focus:ring-2 focus:ring-teal/20 focus:outline-none sm:rounded-r-none sm:border-r-0"
                          autoComplete="off"
                        />
                      </div>
                      <button
                        type="submit"
                        className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-navy px-7 text-sm font-semibold text-white transition-colors hover:bg-navy-light sm:rounded-l-none"
                      >
                        Track
                        <ExternalLink className="h-4 w-4" />
                      </button>
                    </div>
                    {selectedCarrier && !selectedCarrier.supportsAutoFill && (
                      <p className="mt-2 text-xs text-amber-700">This carrier's website may not accept auto-filled tracking numbers. We'll open the official tracking page and you can paste your number there.</p>
                    )}
                  </div>
                </form>

                {error && (
                  <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                    <div className="flex gap-3">
                      <Info className="mt-0.5 h-4 w-4 shrink-0" />
                      <p>{error}</p>
                    </div>
                  </div>
                )}

                {openedUrl && (
                  <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
                    <p className="font-semibold">Official carrier tracking opened</p>
                    <p className="mt-1 text-emerald-800">
                      If a new tab didn't open, use this link:{' '}
                      <a href={openedUrl} target="_blank" rel="noopener noreferrer" className="font-medium underline underline-offset-2">
                        Open tracking page
                      </a>.
                    </p>
                    <p className="mt-2 text-xs text-emerald-700">Tracking updates are provided by the carrier. Sureliner does not control carrier scan timing.</p>
                  </div>
                )}

                <div className="mt-6 rounded-xl bg-slate-50 p-4">
                  <div className="flex gap-3">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-teal" />
                    <div className="text-xs leading-relaxed text-muted space-y-1">
                      <p><span className="font-medium text-ink">When will I get a tracking number?</span> After your payment is confirmed and your shipment has been processed.</p>
                      <p><span className="font-medium text-ink">No tracking number yet?</span> Contact Sureliner with your booking reference and payment confirmation.</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Internal shipment details (only for owner/admin) */}
              {matchedShipmentForDisplay && canViewInternal && (
                <div className="mt-6 rounded-2xl border border-line bg-white p-6 sm:p-8">
                  <div className="flex flex-col gap-4 border-b border-line pb-6 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted">Your Sureliner shipment</p>
                      <h3 className="mt-2 text-xl font-bold text-ink">{matchedShipmentForDisplay.bookingReference}</h3>
                      <p className="mt-1 text-sm text-muted">Internal ref: {matchedShipmentForDisplay.trackingNumber}</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <ShipmentStatusBadge status={matchedShipmentForDisplay.status} />
                      <PaymentStatusBadge status={matchedShipmentForDisplay.paymentStatus} />
                    </div>
                  </div>

                  <dl className="mt-6 grid gap-4 sm:grid-cols-2 text-sm">
                    <div>
                      <dt className="text-xs font-medium uppercase tracking-wider text-muted">Route</dt>
                      <dd className="mt-1 font-medium text-ink">{matchedShipmentForDisplay.sender.city}, {matchedShipmentForDisplay.sender.country} → {matchedShipmentForDisplay.receiver.city}, {matchedShipmentForDisplay.receiver.country}</dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium uppercase tracking-wider text-muted">Carrier / Tracking</dt>
                      <dd className="mt-1 font-medium text-ink">
                        {matchedShipmentForDisplay.carrierName || 'Not assigned'} {matchedShipmentForDisplay.carrierTrackingNumber ? `· ${matchedShipmentForDisplay.carrierTrackingNumber}` : '· Not issued'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium uppercase tracking-wider text-muted">Tracking issuance</dt>
                      <dd className="mt-1"><Badge tone={matchedShipmentForDisplay.trackingIssuanceStatus === 'email_sent' || matchedShipmentForDisplay.trackingIssuanceStatus === 'issued' ? 'success' : 'neutral'}>{TRACKING_ISSUANCE_LABELS[matchedShipmentForDisplay.trackingIssuanceStatus]}</Badge></dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium uppercase tracking-wider text-muted">Created</dt>
                      <dd className="mt-1 font-medium text-ink">{formatDate(matchedShipmentForDisplay.createdAt)}</dd>
                    </div>
                  </dl>

                  <div className="mt-8">
                    <h4 className="text-sm font-bold text-ink">Internal shipment milestones</h4>
                    <p className="mt-1 text-xs text-muted">These are Sureliner processing milestones. For live carrier scans, use the carrier tracking page.</p>
                    <div className="mt-5">
                      <TrackingTimeline shipment={matchedShipmentForDisplay} />
                    </div>
                  </div>
                </div>
              )}

              {matchedShipment && !canViewInternal && lookupDone && (
                <div className="mt-6 rounded-2xl border border-line bg-white p-6">
                  <div className="flex gap-3">
                    <Info className="mt-0.5 h-5 w-5 shrink-0 text-teal" />
                    <div>
                      <p className="text-sm font-semibold text-ink">Internal shipment details are protected</p>
                      <p className="mt-1 text-sm text-muted">
                        For privacy, Sureliner shipment details are only visible to the shipment owner or an administrator. You can still track the parcel on the official carrier website using the tracking number above.
                      </p>
                      {!isAuthenticated && (
                        <Link to="/login" className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-teal hover:text-teal-dark">
                          Log in to view your shipment <ArrowRight className="h-4 w-4" />
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-line bg-white p-6 sm:p-8">
                <h3 className="text-base font-bold text-ink">How tracking works</h3>
                <div className="mt-5 space-y-5">
                  {[
                    { title: 'Book and pay', text: 'Create a shipment booking and complete payment. Payment is confirmed only after secure verification.' },
                    { title: 'Processing', text: 'Sureliner confirms payment, processes your shipment and prepares it for dispatch.' },
                    { title: 'Tracking number issued', text: 'We assign the actual carrier tracking number and send it to your registered email.' },
                    { title: 'Track on carrier site', text: 'Use this portal to open the carrier\'s official tracking page for live scan updates.' },
                  ].map((item, i) => (
                    <div key={item.title} className="flex gap-4">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-teal/10 text-sm font-bold text-teal">{i + 1}</div>
                      <div>
                        <p className="text-sm font-semibold text-ink">{item.title}</p>
                        <p className="mt-1 text-sm leading-relaxed text-muted">{item.text}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-8 rounded-xl border border-line bg-slate-50 p-4">
                  <p className="text-sm font-semibold text-ink">Need help?</p>
                  <p className="mt-1 text-sm text-muted">If your tracking number hasn’t been issued or you can’t find your shipment, contact our support team.</p>
                  <div className="mt-4 flex flex-col gap-3">
                    <LinkButton to="/contact" variant="outline" size="sm">Contact Support</LinkButton>
                    <LinkButton to="/book" variant="primary" size="sm" icon={<Package className="h-4 w-4" />}>Book a Shipment</LinkButton>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
