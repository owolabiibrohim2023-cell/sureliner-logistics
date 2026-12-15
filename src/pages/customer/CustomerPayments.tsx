import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, CreditCard, ArrowUpRight } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { getPaymentsByCustomer } from '@/services/shipmentService';
import { PaymentStatusBadge } from '@/components/common/Badge';
import { EmptyState } from '@/components/common/EmptyState';
import { LinkButton } from '@/components/common/Button';
import { formatCurrency, formatShortDate } from '@/utils/format';

export function CustomerPayments() {
  const { user } = useAuth();
  const [query, setQuery] = useState('');
  const payments = useMemo(() => (user ? getPaymentsByCustomer(user.uid) : []), [user]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return payments;
    return payments.filter((p) =>
      [p.bookingReference, p.invoiceReference, p.description, p.status].some((v) => v.toLowerCase().includes(q)),
    );
  }, [payments, query]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-[0.18em] uppercase text-gold">Payments</p>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">Payment history</h1>
          <p className="mt-1 text-sm text-muted">View your payment records and complete pending payments.</p>
        </div>
        <LinkButton to="/pay" variant="primary" icon={<CreditCard className="h-4 w-4" />}>
          Make a Payment
        </LinkButton>
      </div>

      <div className="rounded-2xl border border-line bg-white">
        <div className="border-b border-line p-4 sm:p-5">
          <div className="relative max-w-md">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by booking ref, invoice, status..."
              className="h-11 w-full rounded-lg border border-line bg-white pl-10 pr-4 text-sm text-ink placeholder:text-slate-400 focus:border-gold focus:ring-2 focus:ring-gold/20 focus:outline-none"
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title={payments.length === 0 ? 'No payments yet' : 'No matching payments'}
              description={payments.length === 0 ? 'Payment records for your bookings will appear here.' : 'Try a different search term.'}
              action={payments.length === 0 ? <LinkButton to="/pay" variant="primary" size="sm">Go to Payment Page</LinkButton> : undefined}
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-sm">
              <thead>
                <tr className="border-b border-line bg-slate-50/70 text-left text-xs uppercase tracking-wider text-muted">
                  <th className="px-5 py-3 font-semibold sm:px-6">Booking Ref</th>
                  <th className="px-5 py-3 font-semibold">Invoice</th>
                  <th className="px-5 py-3 font-semibold">Amount</th>
                  <th className="px-5 py-3 font-semibold">Method</th>
                  <th className="px-5 py-3 font-semibold">Date</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filtered.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/60">
                    <td className="px-5 py-4 sm:px-6 font-medium text-ink">{p.bookingReference}</td>
                    <td className="px-5 py-4 text-muted">{p.invoiceReference}</td>
                    <td className="px-5 py-4 text-ink font-medium">{p.amount > 0 ? formatCurrency(p.amount, p.currency) : 'TBC'}</td>
                    <td className="px-5 py-4 text-muted capitalize">{p.paymentMethod?.replace('_', ' ') || '—'}</td>
                    <td className="px-5 py-4 text-muted whitespace-nowrap">{formatShortDate(p.createdAt)}</td>
                    <td className="px-5 py-4"><PaymentStatusBadge status={p.status} /></td>
                    <td className="px-5 py-4 text-right">
                      {p.status !== 'paid' ? (
                        <Link to={`/pay?ref=${encodeURIComponent(p.bookingReference)}`} className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-2 text-xs font-semibold text-navy hover:bg-slate-50">
                          Pay
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
                      ) : (
                        <span className="text-xs text-muted">—</span>
                      )}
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
