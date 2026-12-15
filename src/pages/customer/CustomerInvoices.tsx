import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, FileText, ArrowUpRight } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { getInvoicesByCustomer } from '@/services/shipmentService';
import { PaymentStatusBadge } from '@/components/common/Badge';
import { EmptyState } from '@/components/common/EmptyState';
import { formatCurrency, formatShortDate } from '@/utils/format';

export function CustomerInvoices() {
  const { user } = useAuth();
  const [query, setQuery] = useState('');
  const invoices = useMemo(() => (user ? getInvoicesByCustomer(user.uid) : []), [user]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return invoices;
    return invoices.filter((inv) =>
      [inv.invoiceReference, inv.bookingReference, inv.paymentStatus].some((v) => v.toLowerCase().includes(q)),
    );
  }, [invoices, query]);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold tracking-[0.18em] uppercase text-gold">Invoices</p>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">Your invoices</h1>
        <p className="mt-1 text-sm text-muted">Review invoice details and payment status for your shipments.</p>
      </div>

      <div className="rounded-2xl border border-line bg-white">
        <div className="border-b border-line p-4 sm:p-5">
          <div className="relative max-w-md">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search invoices..."
              className="h-11 w-full rounded-lg border border-line bg-white pl-10 pr-4 text-sm text-ink placeholder:text-slate-400 focus:border-gold focus:ring-2 focus:ring-gold/20 focus:outline-none"
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={<FileText className="h-6 w-6" />}
              title={invoices.length === 0 ? 'No invoices yet' : 'No matching invoices'}
              description={invoices.length === 0 ? 'Invoices for your bookings will appear here.' : 'Try a different search term.'}
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-sm">
              <thead>
                <tr className="border-b border-line bg-slate-50/70 text-left text-xs uppercase tracking-wider text-muted">
                  <th className="px-5 py-3 font-semibold sm:px-6">Invoice Ref</th>
                  <th className="px-5 py-3 font-semibold">Booking Ref</th>
                  <th className="px-5 py-3 font-semibold">Amount</th>
                  <th className="px-5 py-3 font-semibold">Due Date</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filtered.map((inv) => (
                  <tr key={inv.id} className="hover:bg-slate-50/60">
                    <td className="px-5 py-4 sm:px-6">
                      <p className="font-semibold text-ink">{inv.invoiceReference}</p>
                      <p className="mt-0.5 text-xs text-muted">{formatShortDate(inv.createdAt)}</p>
                    </td>
                    <td className="px-5 py-4 text-muted">{inv.bookingReference}</td>
                    <td className="px-5 py-4 font-medium text-ink">{inv.amount > 0 ? formatCurrency(inv.amount, inv.currency) : 'TBC'}</td>
                    <td className="px-5 py-4 text-muted whitespace-nowrap">{formatShortDate(inv.dueDate)}</td>
                    <td className="px-5 py-4"><PaymentStatusBadge status={inv.paymentStatus} /></td>
                    <td className="px-5 py-4 text-right">
                      <Link
                        to={`/pay?ref=${encodeURIComponent(inv.invoiceReference)}`}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-2 text-xs font-semibold text-navy hover:bg-slate-50"
                      >
                        View
                        <ArrowUpRight className="h-3.5 w-3.5" />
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
