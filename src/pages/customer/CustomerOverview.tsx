import { Link } from 'react-router-dom';
import { Package, Truck, CheckCircle2, CreditCard, ArrowRight, Plus, Clock } from 'lucide-react';
import { StatCard } from '@/components/common/StatCard';
import { ShipmentStatusBadge, PaymentStatusBadge } from '@/components/common/Badge';
import { LinkButton } from '@/components/common/Button';
import { EmptyState } from '@/components/common/EmptyState';
import { useAuth } from '@/context/AuthContext';
import { getShipmentsByCustomer, getPaymentsByCustomer } from '@/services/shipmentService';
import { getShipmentStats } from '@/services/shipmentService';
import { formatShortDate, formatRelativeTime } from '@/utils/format';

export function CustomerOverview() {
  const { user } = useAuth();
  const shipments = user ? getShipmentsByCustomer(user.uid) : [];
  const payments = user ? getPaymentsByCustomer(user.uid) : [];
  const stats = getShipmentStats(shipments);
  const pendingPayments = payments.filter((p) => p.status === 'unpaid' || p.status === 'payment_pending').length;
  const recentShipments = shipments.slice(0, 5);

  // Build recent activity from shipment events
  const recentActivity = shipments
    .flatMap((s) => s.events.map((e) => ({ ...e, trackingNumber: s.trackingNumber })))
    .sort((a, b) => +new Date(b.timestamp) - +new Date(a.timestamp))
    .slice(0, 6);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-[0.18em] uppercase text-gold">Overview</p>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
            Welcome{user?.fullName ? `, ${user.fullName.split(' ')[0]}` : ''}.
          </h1>
          <p className="mt-1 text-sm text-muted">Here's what's happening with your shipments.</p>
        </div>
        <LinkButton to="/dashboard/book" variant="primary" icon={<Plus className="h-4 w-4" />}>
          Book Shipment
        </LinkButton>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Shipments" value={stats.total} icon={<Package className="h-5 w-5" />} tone="default" />
        <StatCard label="Active Shipments" value={stats.active} icon={<Truck className="h-5 w-5" />} tone="gold" />
        <StatCard label="Delivered" value={stats.delivered} icon={<CheckCircle2 className="h-5 w-5" />} tone="green" />
        <StatCard label="Pending Payments" value={pendingPayments} icon={<CreditCard className="h-5 w-5" />} tone={pendingPayments > 0 ? 'red' : 'default'} />
      </div>

      <div className="grid gap-6 xl:grid-cols-12">
        {/* Recent bookings */}
        <div className="xl:col-span-7">
          <div className="rounded-2xl border border-line bg-white">
            <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-4 sm:px-6">
              <div>
                <h2 className="text-base font-bold text-ink">Recent bookings</h2>
                <p className="mt-0.5 text-sm text-muted">Your latest shipments at a glance.</p>
              </div>
              <Link to="/dashboard/shipments" className="inline-flex items-center gap-1 text-sm font-semibold text-navy hover:text-gold-dark">
                View all <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {recentShipments.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  title="No shipments yet"
                  description="When you book a shipment, it will appear here."
                  action={<LinkButton to="/dashboard/book" variant="primary" size="sm" icon={<Plus className="h-4 w-4" />}>Book your first shipment</LinkButton>}
                />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] text-sm">
                  <thead>
                    <tr className="border-b border-line bg-slate-50/70 text-left text-xs uppercase tracking-wider text-muted">
                      <th className="px-5 py-3 font-semibold sm:px-6">Tracking No.</th>
                      <th className="px-5 py-3 font-semibold">Destination</th>
                      <th className="px-5 py-3 font-semibold">Date</th>
                      <th className="px-5 py-3 font-semibold">Status</th>
                      <th className="px-5 py-3 font-semibold">Payment</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {recentShipments.map((s) => (
                      <tr key={s.id} className="hover:bg-slate-50/60">
                        <td className="px-5 py-4 sm:px-6">
                          <Link to={`/dashboard/track?ref=${encodeURIComponent(s.trackingNumber)}`} className="font-semibold text-navy hover:text-gold-dark">
                            {s.trackingNumber}
                          </Link>
                          <p className="mt-0.5 text-xs text-muted">{s.bookingReference}</p>
                        </td>
                        <td className="px-5 py-4 text-muted">{s.receiver.city}, {s.receiver.state}</td>
                        <td className="px-5 py-4 text-muted">{formatShortDate(s.createdAt)}</td>
                        <td className="px-5 py-4"><ShipmentStatusBadge status={s.status} /></td>
                        <td className="px-5 py-4"><PaymentStatusBadge status={s.paymentStatus} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Recent activity */}
        <div className="xl:col-span-5">
          <div className="rounded-2xl border border-line bg-white h-full">
            <div className="border-b border-line px-5 py-4 sm:px-6">
              <h2 className="text-base font-bold text-ink">Recent activity</h2>
              <p className="mt-0.5 text-sm text-muted">Latest updates across your shipments.</p>
            </div>
            <div className="p-5 sm:p-6">
              {recentActivity.length === 0 ? (
                <div className="py-8 text-center">
                  <Clock className="mx-auto h-8 w-8 text-slate-300" />
                  <p className="mt-3 text-sm text-muted">No activity yet.</p>
                </div>
              ) : (
                <div className="space-y-5">
                  {recentActivity.map((event) => (
                    <div key={event.id} className="flex gap-3">
                      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-navy/5 text-navy">
                        <Package className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-ink">{event.title}</p>
                        <p className="mt-0.5 text-xs text-muted truncate">{event.trackingNumber} · {event.description}</p>
                        <p className="mt-1 text-xs text-slate-400">{formatRelativeTime(event.timestamp)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
