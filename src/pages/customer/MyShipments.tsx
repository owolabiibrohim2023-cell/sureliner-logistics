import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Filter, Eye, Plus } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { getShipmentsByCustomer } from '@/services/shipmentService';
import { ShipmentStatusBadge, PaymentStatusBadge } from '@/components/common/Badge';
import { LinkButton } from '@/components/common/Button';
import { EmptyState } from '@/components/common/EmptyState';
import { formatShortDate } from '@/utils/format';
import { SHIPMENT_STATUS_LABELS } from '@/utils/constants';
import type { ShipmentStatus } from '@/types';

const statusOptions: Array<{ value: 'all' | ShipmentStatus; label: string }> = [
  { value: 'all', label: 'All statuses' },
  ...Object.entries(SHIPMENT_STATUS_LABELS).map(([value, label]) => ({ value: value as ShipmentStatus, label })),
];

export function MyShipments() {
  const { user } = useAuth();
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<'all' | ShipmentStatus>('all');

  const shipments = useMemo(() => (user ? getShipmentsByCustomer(user.uid) : []), [user]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return shipments.filter((s) => {
      const matchesStatus = status === 'all' || s.status === status;
      const matchesQuery =
        !q ||
        s.trackingNumber.toLowerCase().includes(q) ||
        s.bookingReference.toLowerCase().includes(q) ||
        s.receiver.fullName.toLowerCase().includes(q) ||
        s.receiver.city.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [shipments, query, status]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-[0.18em] uppercase text-gold">My Shipments</p>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">Your shipments</h1>
          <p className="mt-1 text-sm text-muted">View and track all your booked shipments.</p>
        </div>
        <LinkButton to="/dashboard/book" variant="primary" icon={<Plus className="h-4 w-4" />}>
          New Booking
        </LinkButton>
      </div>

      <div className="rounded-2xl border border-line bg-white">
        <div className="border-b border-line p-4 sm:p-5">
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by tracking number, reference, receiver..."
                className="h-11 w-full rounded-lg border border-line bg-white pl-10 pr-4 text-sm text-ink placeholder:text-slate-400 focus:border-gold focus:ring-2 focus:ring-gold/20 focus:outline-none"
              />
            </div>
            <div className="relative md:w-56">
              <Filter className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as any)}
                className="h-11 w-full appearance-none rounded-lg border border-line bg-white pl-10 pr-10 text-sm text-ink focus:border-gold focus:ring-2 focus:ring-gold/20 focus:outline-none"
              >
                {statusOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title={shipments.length === 0 ? 'No shipments yet' : 'No matching shipments'}
              description={shipments.length === 0 ? 'You haven\'t booked any shipments yet. Create your first booking to get started.' : 'Try adjusting your search or filter.'}
              action={shipments.length === 0 ? <LinkButton to="/dashboard/book" variant="primary" size="sm">Book a shipment</LinkButton> : undefined}
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-sm">
              <thead>
                <tr className="border-b border-line bg-slate-50/70 text-left text-xs uppercase tracking-wider text-muted">
                  <th className="px-5 py-3 font-semibold sm:px-6">Tracking / Ref</th>
                  <th className="px-5 py-3 font-semibold">Receiver</th>
                  <th className="px-5 py-3 font-semibold">Route</th>
                  <th className="px-5 py-3 font-semibold">Date</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold">Payment</th>
                  <th className="px-5 py-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filtered.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50/60">
                    <td className="px-5 py-4 sm:px-6">
                      <p className="font-semibold text-ink">{s.trackingNumber}</p>
                      <p className="mt-0.5 text-xs text-muted">{s.bookingReference}</p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-medium text-ink">{s.receiver.fullName}</p>
                      <p className="mt-0.5 text-xs text-muted">{s.receiver.phone}</p>
                    </td>
                    <td className="px-5 py-4 text-muted">
                      {s.sender.city} → {s.receiver.city}
                    </td>
                    <td className="px-5 py-4 text-muted whitespace-nowrap">{formatShortDate(s.createdAt)}</td>
                    <td className="px-5 py-4"><ShipmentStatusBadge status={s.status} /></td>
                    <td className="px-5 py-4"><PaymentStatusBadge status={s.paymentStatus} /></td>
                    <td className="px-5 py-4 text-right">
                      <Link
                        to={`/dashboard/track?ref=${encodeURIComponent(s.trackingNumber)}`}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-2 text-xs font-semibold text-navy hover:bg-slate-50"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
