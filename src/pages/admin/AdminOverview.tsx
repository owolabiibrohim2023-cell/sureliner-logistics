import { Link } from 'react-router-dom';
import { Package, Truck, CheckCircle2, Users, CreditCard, FileText, ArrowRight, Clock } from 'lucide-react';
import { StatCard } from '@/components/common/StatCard';
import { ShipmentStatusBadge, PaymentStatusBadge } from '@/components/common/Badge';
import { LinkButton } from '@/components/common/Button';
import { getAllShipments, getAllPayments } from '@/services/shipmentService';
import { getDashboardStats } from '@/services/adminService';
import { formatShortDate, formatRelativeTime } from '@/utils/format';

export function AdminOverview() {
  const stats = getDashboardStats();
  const shipments = getAllShipments().slice(0, 6);
  const payments = getAllPayments().slice(0, 5);
  const recentActivity = getAllShipments()
    .flatMap((s) => s.events.map((e) => ({ ...e, trackingNumber: s.trackingNumber })))
    .sort((a, b) => +new Date(b.timestamp) - +new Date(a.timestamp))
    .slice(0, 6);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-[0.18em] uppercase text-gold">Admin Overview</p>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">Dashboard</h1>
          <p className="mt-1 text-sm text-muted">Monitor shipments, payments, and customer activity.</p>
        </div>
        <LinkButton to="/admin/shipments" variant="primary" icon={<Package className="h-4 w-4" />}>
          Manage Shipments
        </LinkButton>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Shipments" value={stats.totalShipments} icon={<Package className="h-5 w-5" />} />
        <StatCard label="In Transit / Active" value={stats.inTransit} icon={<Truck className="h-5 w-5" />} tone="gold" />
        <StatCard label="Delivered" value={stats.delivered} icon={<CheckCircle2 className="h-5 w-5" />} tone="green" />
        <StatCard label="Pending / Unpaid" value={stats.unpaidPayments} icon={<CreditCard className="h-5 w-5" />} tone={stats.unpaidPayments > 0 ? 'red' : 'default'} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-line bg-white p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-600"><Users className="h-5 w-5" /></div>
            <div>
              <p className="text-xs text-muted">Customers</p>
              <p className="text-xl font-extrabold text-ink">{stats.totalCustomers}</p>
            </div>
          </div>
        </div>
        <div className="rounded-2xl border border-line bg-white p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600"><Clock className="h-5 w-5" /></div>
            <div>
              <p className="text-xs text-muted">Pending Shipments</p>
              <p className="text-xl font-extrabold text-ink">{stats.pendingShipments}</p>
            </div>
          </div>
        </div>
        <div className="rounded-2xl border border-line bg-white p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600"><CreditCard className="h-5 w-5" /></div>
            <div>
              <p className="text-xs text-muted">Payment Records</p>
              <p className="text-xl font-extrabold text-ink">{stats.totalPayments}</p>
            </div>
          </div>
        </div>
        <div className="rounded-2xl border border-line bg-white p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600"><FileText className="h-5 w-5" /></div>
            <div>
              <p className="text-xs text-muted">Invoices</p>
              <p className="text-xl font-extrabold text-ink">{stats.totalInvoices}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-12">
        <div className="xl:col-span-7 rounded-2xl border border-line bg-white">
          <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-4 sm:px-6">
            <div>
              <h2 className="text-base font-bold text-ink">Recent shipments</h2>
              <p className="mt-0.5 text-sm text-muted">Latest bookings across all customers.</p>
            </div>
            <Link to="/admin/shipments" className="inline-flex items-center gap-1 text-sm font-semibold text-navy hover:text-gold-dark">
              View all <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-sm">
              <thead>
                <tr className="border-b border-line bg-slate-50/70 text-left text-xs uppercase tracking-wider text-muted">
                  <th className="px-5 py-3 font-semibold sm:px-6">Tracking</th>
                  <th className="px-5 py-3 font-semibold">Customer</th>
                  <th className="px-5 py-3 font-semibold">Route</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {shipments.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50/60">
                    <td className="px-5 py-4 sm:px-6">
                      <Link to={`/admin/shipments/${s.id}`} className="font-semibold text-navy hover:text-gold-dark">{s.trackingNumber}</Link>
                      <p className="mt-0.5 text-xs text-muted">{s.bookingReference}</p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-medium text-ink">{s.sender.fullName}</p>
                      <p className="mt-0.5 text-xs text-muted">{s.sender.phone}</p>
                    </td>
                    <td className="px-5 py-4 text-muted">{s.sender.city} → {s.receiver.city}</td>
                    <td className="px-5 py-4"><ShipmentStatusBadge status={s.status} /></td>
                    <td className="px-5 py-4 text-muted whitespace-nowrap">{formatShortDate(s.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="xl:col-span-5 rounded-2xl border border-line bg-white">
          <div className="border-b border-line px-5 py-4 sm:px-6">
            <h2 className="text-base font-bold text-ink">Recent activity</h2>
            <p className="mt-0.5 text-sm text-muted">Latest shipment status updates.</p>
          </div>
          <div className="p-5 sm:p-6 space-y-5">
            {recentActivity.map((event) => (
              <div key={event.id} className="flex gap-3">
                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-navy/5 text-navy">
                  <Package className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-ink">{event.title}</p>
                  <p className="mt-0.5 text-xs text-muted truncate">{event.trackingNumber} · {event.location}</p>
                  <p className="mt-1 text-xs text-slate-400">{formatRelativeTime(event.timestamp)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
