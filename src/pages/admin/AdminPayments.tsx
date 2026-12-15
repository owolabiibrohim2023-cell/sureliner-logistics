import { useMemo, useState } from 'react';
import { Search, Filter, ShieldAlert } from 'lucide-react';
import { getAllPayments } from '@/services/shipmentService';
import { updatePaymentRecord } from '@/services/adminService';
import { PaymentStatusBadge } from '@/components/common/Badge';
import { EmptyState } from '@/components/common/EmptyState';
import { Modal } from '@/components/common/Modal';
import { Button } from '@/components/common/Button';
import { Select } from '@/components/common/Select';
import { Input } from '@/components/common/Input';
import { useToast } from '@/context/ToastContext';
import { formatCurrency, formatShortDate } from '@/utils/format';
import type { PaymentRecord, PaymentStatus } from '@/types';

const statusOptions: Array<{ value: 'all' | PaymentStatus; label: string }> = [
  { value: 'all', label: 'All statuses' },
  { value: 'unpaid', label: 'Unpaid' },
  { value: 'payment_pending', label: 'Payment Pending' },
  { value: 'paid', label: 'Paid (verified)' },
  { value: 'payment_failed', label: 'Payment Failed' },
  { value: 'refund_pending', label: 'Refund Pending' },
  { value: 'refunded', label: 'Refunded' },
];

const editableStatusOptions: Array<{ value: PaymentStatus; label: string }> = [
  { value: 'unpaid', label: 'Unpaid' },
  { value: 'payment_pending', label: 'Payment Pending' },
  { value: 'payment_failed', label: 'Payment Failed' },
  { value: 'refund_pending', label: 'Refund Pending' },
  { value: 'refunded', label: 'Refunded' },
  { value: 'paid', label: 'Paid (verified only)' },
];

export function AdminPayments() {
  const toast = useToast();
  const [tick, setTick] = useState(0);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<'all' | PaymentStatus>('all');
  const [editing, setEditing] = useState<PaymentRecord | null>(null);
  const [editStatus, setEditStatus] = useState<PaymentStatus>('unpaid');
  const [editAmount, setEditAmount] = useState('');
  const [editReference, setEditReference] = useState('');
  const [manualConfirm, setManualConfirm] = useState(false);
  const [saving, setSaving] = useState(false);

  const payments = useMemo(() => getAllPayments(), [tick]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return payments.filter((p) => {
      const matchesStatus = status === 'all' || p.status === status;
      const matchesQuery =
        !q ||
        [p.bookingReference, p.invoiceReference, p.customerName, p.description, p.paystackReference || ''].some((v) => v.toLowerCase().includes(q));
      return matchesStatus && matchesQuery;
    });
  }, [payments, query, status]);

  const openEdit = (p: PaymentRecord) => {
    setEditing(p);
    setEditStatus(p.status);
    setEditAmount(String(p.amount || ''));
    setEditReference(p.paystackReference || '');
    setManualConfirm(false);
  };

  const save = async () => {
    if (!editing) return;
    if (editStatus === 'paid' && !manualConfirm && editing.status !== 'paid') {
      toast.error('Verification required', 'To mark a payment as paid, confirm that you have verified the transaction (Paystack dashboard/webhook) or use the manual confirmation checkbox.');
      return;
    }
    setSaving(true);
    try {
      await new Promise((r) => setTimeout(r, 300));
      const res = updatePaymentRecord(editing.id, {
        status: editStatus,
        amount: Number(editAmount) || 0,
        paystackReference: editReference.trim() || editing.paystackReference,
        paidAt: editStatus === 'paid' ? (editing.paidAt || new Date().toISOString()) : editing.paidAt,
        verifiedAt: editStatus === 'paid' ? (editing.verifiedAt || new Date().toISOString()) : editing.verifiedAt,
        verificationSource: editStatus === 'paid' ? (editing.verificationSource || 'manual_admin') : editing.verificationSource,
        description:
          editStatus === 'paid' && !editing.paidAt
            ? `${editing.description} (manually confirmed by admin — verify against Paystack before production use)`
            : editing.description,
      }, { allowManualPaid: manualConfirm });

      if (res.error) {
        toast.error('Could not update payment', res.error);
        return;
      }

      toast.success('Payment updated', 'Payment record has been updated.');
      setEditing(null);
      setTick((t) => t + 1);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold tracking-[0.18em] uppercase text-gold">Payments</p>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">Payment records</h1>
        <p className="mt-1 text-sm text-muted">View and manage customer payment records. Payments should only be marked paid after server-side verification (Paystack webhook/verify) or an explicit manual confirmation.</p>
      </div>

      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
        <div className="flex items-start gap-3">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
          <p><span className="font-semibold">Payment safety rule:</span> Do not mark a payment as paid based on a frontend redirect alone. In production, Paystack webhook/verify is the source of truth.</p>
        </div>
      </div>

      <div className="rounded-2xl border border-line bg-white">
        <div className="border-b border-line p-4 sm:p-5">
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search payments..."
                className="h-11 w-full rounded-lg border border-line bg-white pl-10 pr-4 text-sm text-ink placeholder:text-slate-400 focus:border-gold focus:ring-2 focus:ring-gold/20 focus:outline-none"
              />
            </div>
            <div className="relative md:w-52">
              <Filter className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <select value={status} onChange={(e) => setStatus(e.target.value as any)} className="h-11 w-full appearance-none rounded-lg border border-line bg-white pl-10 pr-10 text-sm text-ink focus:border-gold focus:ring-2 focus:ring-gold/20 focus:outline-none">
                {statusOptions.map((opt) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
              </select>
            </div>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="p-6"><EmptyState title="No payments found" description="Payment records will appear here." /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[920px] text-sm">
              <thead>
                <tr className="border-b border-line bg-slate-50/70 text-left text-xs uppercase tracking-wider text-muted">
                  <th className="px-5 py-3 font-semibold sm:px-6">Customer</th>
                  <th className="px-5 py-3 font-semibold">Booking / Invoice</th>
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
                    <td className="px-5 py-4 sm:px-6 font-medium text-ink">{p.customerName}</td>
                    <td className="px-5 py-4">
                      <p className="text-ink">{p.bookingReference}</p>
                      <p className="mt-0.5 text-xs text-muted">{p.invoiceReference}</p>
                      {p.paystackReference && <p className="mt-0.5 text-[11px] text-muted">Ref: {p.paystackReference}</p>}
                    </td>
                    <td className="px-5 py-4 font-medium text-ink">{p.amount > 0 ? formatCurrency(p.amount, p.currency) : 'TBC'}</td>
                    <td className="px-5 py-4 text-muted capitalize">{p.paymentMethod?.replace('_', ' ') || '—'}</td>
                    <td className="px-5 py-4 text-muted whitespace-nowrap">{formatShortDate(p.createdAt)}</td>
                    <td className="px-5 py-4"><PaymentStatusBadge status={p.status} /></td>
                    <td className="px-5 py-4 text-right">
                      <button onClick={() => openEdit(p)} className="rounded-lg border border-line px-3 py-2 text-xs font-semibold text-navy hover:bg-slate-50">
                        Update
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal open={!!editing} onClose={() => setEditing(null)} title="Update payment record" description={editing ? `${editing.bookingReference} · ${editing.invoiceReference}` : ''}>
        {editing && (
          <div className="space-y-4">
            <Select label="Payment status" value={editStatus} onChange={(e) => setEditStatus(e.target.value as PaymentStatus)}>
              {editableStatusOptions.map((opt) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
            </Select>
            <Input label="Amount (NGN)" type="number" min={0} value={editAmount} onChange={(e) => setEditAmount(e.target.value)} hint="Set the confirmed amount. Use 0 if not yet confirmed." />
            <Input label="Paystack/reference ID (optional)" value={editReference} onChange={(e) => setEditReference(e.target.value)} placeholder="e.g. SL-..." />
            <div className="rounded-xl bg-slate-50 p-4 text-xs text-muted space-y-1">
              <p><span className="font-medium text-ink">Customer:</span> {editing.customerName}</p>
              <p><span className="font-medium text-ink">Description:</span> {editing.description}</p>
              <p><span className="font-medium text-ink">Verification:</span> {editing.verificationSource || 'none'}{editing.verifiedAt ? ` (${formatShortDate(editing.verifiedAt)})` : ''}</p>
            </div>

            {editStatus === 'paid' && editing.status !== 'paid' && (
              <label className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                <input type="checkbox" className="mt-1" checked={manualConfirm} onChange={(e) => setManualConfirm(e.target.checked)} />
                <span>
                  <span className="font-semibold block">I confirm this payment has been verified.</span>
                  <span className="text-xs text-amber-800">For production, only mark paid after Paystack webhook/verify confirms the transaction. This manual action will be recorded as a manual admin confirmation.</span>
                </span>
              </label>
            )}

            <div className="flex justify-end gap-3 pt-2">
              <Button variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
              <Button onClick={save} loading={saving}>{saving ? 'Saving...' : 'Save Changes'}</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
