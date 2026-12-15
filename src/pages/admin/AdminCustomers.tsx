import { useMemo, useState } from 'react';
import { Search, Mail, Phone, Package } from 'lucide-react';
import { getAdminCustomers } from '@/services/adminService';
import { EmptyState } from '@/components/common/EmptyState';
import { formatShortDate } from '@/utils/format';

export function AdminCustomers() {
  const [query, setQuery] = useState('');
  const customers = useMemo(() => getAdminCustomers(), []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter((c) =>
      [c.name, c.email, c.phone, c.id].some((v) => v.toLowerCase().includes(q)),
    );
  }, [customers, query]);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold tracking-[0.18em] uppercase text-gold">Customers</p>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">Customers</h1>
        <p className="mt-1 text-sm text-muted">View customers who have booked shipments or created accounts.</p>
      </div>

      <div className="rounded-2xl border border-line bg-white">
        <div className="border-b border-line p-4 sm:p-5">
          <div className="relative max-w-md">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search customers..."
              className="h-11 w-full rounded-lg border border-line bg-white pl-10 pr-4 text-sm text-ink placeholder:text-slate-400 focus:border-gold focus:ring-2 focus:ring-gold/20 focus:outline-none"
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="p-6">
            <EmptyState title="No customers found" description="Customers will appear here when they create accounts or book shipments." />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-sm">
              <thead>
                <tr className="border-b border-line bg-slate-50/70 text-left text-xs uppercase tracking-wider text-muted">
                  <th className="px-5 py-3 font-semibold sm:px-6">Customer</th>
                  <th className="px-5 py-3 font-semibold">Email</th>
                  <th className="px-5 py-3 font-semibold">Phone</th>
                  <th className="px-5 py-3 font-semibold">Shipments</th>
                  <th className="px-5 py-3 font-semibold">Last Activity</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filtered.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/60">
                    <td className="px-5 py-4 sm:px-6">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-navy/5 text-xs font-bold text-navy">
                          {c.name.split(' ').filter(Boolean).slice(0, 2).map((p) => p[0]).join('')}
                        </div>
                        <div>
                          <p className="font-medium text-ink">{c.name}</p>
                          <p className="text-xs text-muted">{c.id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-muted">
                      <span className="inline-flex items-center gap-2"><Mail className="h-3.5 w-3.5" />{c.email}</span>
                    </td>
                    <td className="px-5 py-4 text-muted">
                      <span className="inline-flex items-center gap-2"><Phone className="h-3.5 w-3.5" />{c.phone}</span>
                    </td>
                    <td className="px-5 py-4">
                      <span className="inline-flex items-center gap-2 font-medium text-ink"><Package className="h-3.5 w-3.5 text-muted" />{c.shipments}</span>
                    </td>
                    <td className="px-5 py-4 text-muted whitespace-nowrap">{formatShortDate(c.lastBooking)}</td>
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
