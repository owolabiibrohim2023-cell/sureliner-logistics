import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, ArrowRight, Package } from 'lucide-react';
import { TrackingTimeline } from '@/components/shipment/TrackingTimeline';
import { ShipmentStatusBadge, PaymentStatusBadge } from '@/components/common/Badge';
import { getShipmentByTrackingNumber, getShipmentByBookingReference, getShipmentsByCustomer } from '@/services/shipmentService';
import { useAuth } from '@/context/AuthContext';
import type { Shipment } from '@/types';
import { formatDate } from '@/utils/format';
import { SHIPMENT_STATUS_LABELS } from '@/utils/constants';

export function CustomerTrack() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialRef = searchParams.get('ref') || '';
  const [query, setQuery] = useState(initialRef);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Shipment | null>(null);
  const { user } = useAuth();

  const myShipments = user ? getShipmentsByCustomer(user.uid) : [];

  const runSearch = async (ref: string) => {
    const value = ref.trim();
    if (!value) {
      setError('Please enter a tracking number or booking reference.');
      setResult(null);
      return;
    }
    setError('');
    setLoading(true);
    await new Promise((r) => setTimeout(r, 400));
    const found = getShipmentByTrackingNumber(value) || getShipmentByBookingReference(value);
    if (!found) {
      setResult(null);
      setError('No shipment found for this reference. Please check and try again.');
    } else {
      setResult(found);
    }
    setLoading(false);
  };

  useEffect(() => {
    const ref = searchParams.get('ref');
    if (ref) {
      setQuery(ref);
      runSearch(ref);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const value = query.trim();
    setSearchParams(value ? { ref: value } : {});
    runSearch(value);
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold tracking-[0.18em] uppercase text-gold">Track Shipment</p>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">Track a shipment</h1>
        <p className="mt-1 text-sm text-muted">Enter a tracking number to see the latest status and timeline.</p>
      </div>

      <div className="rounded-2xl border border-line bg-white p-5 sm:p-6">
        <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => { setQuery(e.target.value); if (error) setError(''); }}
              placeholder="Enter tracking number or booking reference"
              className="h-11 w-full rounded-lg border border-line bg-white pl-10 pr-4 text-sm text-ink placeholder:text-slate-400 focus:border-gold focus:ring-2 focus:ring-gold/20 focus:outline-none"
            />
          </div>
          <button type="submit" disabled={loading} className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-navy px-6 text-sm font-semibold text-white hover:bg-navy-light disabled:opacity-70">
            {loading ? 'Searching...' : 'Track'}
            {!loading && <ArrowRight className="h-4 w-4" />}
          </button>
        </form>
        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

        {myShipments.length > 0 && !result && (
          <div className="mt-4">
            <p className="text-xs text-muted">Your shipments:</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {myShipments.slice(0, 4).map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => { setQuery(s.trackingNumber); setSearchParams({ ref: s.trackingNumber }); runSearch(s.trackingNumber); }}
                  className="rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-medium text-navy hover:border-gold/30 hover:bg-gold-50"
                >
                  {s.trackingNumber}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {loading && (
        <div className="rounded-2xl border border-line bg-white p-8">
          <div className="flex items-center gap-3 text-sm text-muted">
            <span className="h-5 w-5 animate-spin rounded-full border-2 border-navy/10 border-t-gold" />
            Looking up shipment...
          </div>
        </div>
      )}

      {!loading && result && (
        <div className="grid gap-6 xl:grid-cols-12">
          <div className="xl:col-span-7 rounded-2xl border border-line bg-white p-6">
            <div className="flex flex-col gap-4 border-b border-line pb-5 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted">Tracking number</p>
                <p className="mt-2 text-2xl font-extrabold tracking-tight text-navy">{result.trackingNumber}</p>
                <p className="mt-1 text-sm text-muted">Booking ref: {result.bookingReference}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <ShipmentStatusBadge status={result.status} />
                <PaymentStatusBadge status={result.paymentStatus} />
              </div>
            </div>
            <div className="mt-6">
              <h2 className="text-base font-bold text-ink">Shipment timeline</h2>
              <div className="mt-5">
                <TrackingTimeline shipment={result} />
              </div>
            </div>
          </div>

          <div className="xl:col-span-5 space-y-6">
            <div className="rounded-2xl border border-line bg-white p-6">
              <h2 className="text-base font-bold text-ink">Details</h2>
              <dl className="mt-4 space-y-3 text-sm">
                <Row label="Status" value={SHIPMENT_STATUS_LABELS[result.status]} />
                <Row label="Booking date" value={formatDate(result.createdAt)} />
                {result.estimatedDelivery && <Row label="Estimated delivery" value={formatDate(result.estimatedDelivery)} />}
                <Row label="Origin" value={`${result.sender.city}, ${result.sender.state}`} />
                <Row label="Destination" value={`${result.receiver.city}, ${result.receiver.state}`} />
                <Row label="Receiver" value={result.receiver.fullName} />
                <Row label="Package" value={result.package.description} />
              </dl>
            </div>
          </div>
        </div>
      )}

      {!loading && !result && !error && (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-14 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-navy/5 text-navy">
            <Package className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-ink">Track a shipment</h2>
          <p className="mt-2 text-sm text-muted">Enter a tracking number above to see shipment progress.</p>
        </div>
      )}
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-muted">{label}</dt>
      <dd className="font-medium text-ink text-right">{value}</dd>
    </div>
  );
}
