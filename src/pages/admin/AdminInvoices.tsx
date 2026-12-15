import { useMemo, useState } from 'react';
import { Search, Plus } from 'lucide-react';
import { getAllInvoices } from '@/services/shipmentService';
import { updateInvoiceRecord, createInvoiceRecord } from '@/services/adminService';
import { PaymentStatusBadge } from '@/components/common/Badge';
import { EmptyState } from '@/components/common/EmptyState';
import { Modal } from '@/components/common/Modal';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { Select } from '@/components/common/Select';
import { useToast } from '@/context/ToastContext';
import { formatCurrency, formatShortDate, generateInvoiceReference } from '@/utils/format';
import type { Invoice, PaymentStatus } from '@/types';

export function AdminInvoices() {
  const toast = useToast();
  const [tick, setTick] = useState(0);
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState<Invoice | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    invoiceReference: generateInvoiceReference(),
    customerName: '',
    customerId: '',
    bookingReference: '',
    amount: '',
    paymentStatus: 'unpaid' as PaymentStatus,
    dueDate: new Date().toISOString().slice(0, 10),
  });

  const [editStatus, setEditStatus] = useState<PaymentStatus>('unpaid');
  const [editAmount, setEditAmount] = useState('');

  const invoices = useMemo(() => getAllInvoices(), [tick]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return invoices;
    return invoices.filter((inv) =>
      [inv.invoiceReference, inv.bookingReference, inv.customerName, inv.paymentStatus].some((v) => v.toLowerCase().includes(q)),
    );
  }, [invoices, query]);

  const openEdit = (inv: Invoice) => {
    setEditing(inv);
    setEditStatus(inv.paymentStatus);
    setEditAmount(String(inv.amount || ''));
  };

  const saveEdit = async () => {
    if (!editing) return;
    setSaving(true);
    try {
      await new Promise((r) => setTimeout(r, 300));
      updateInvoiceRecord(editing.id, { paymentStatus: editStatus, amount: Number(editAmount) || 0 });
      toast.success('Invoice updated', 'Invoice has been updated.');
      setEditing(null);
      setTick((t) => t + 1);
    } finally {
      setSaving(false);
    }
  };

  const handleCreate = async () => {
    if (!form.customerName.trim() || !form.bookingReference.trim()) {
      toast.error('Missing fields', 'Customer name and booking reference are required.');
      return;
    }
    setSaving(true);
    try {
      await new Promise((r) => setTimeout(r, 300));
      createInvoiceRecord({
        invoiceReference: form.invoiceReference.trim() || generateInvoiceReference(),
        customerId: form.customerId.trim() || 'manual',
        customerName: form.customerName.trim(),
        shipmentId: '',
        bookingReference: form.bookingReference.trim(),
        amount: Number(form.amount) || 0,
        currency: 'NGN',
        paymentStatus: form.paymentStatus,
        dueDate: form.dueDate,
        items: [{ label: 'Shipment charge (configured manually)', amount: Number(form.amount) || 0 }],
      });
      toast.success('Invoice created', 'The invoice has been created.');
      setShowCreate(false);
      setForm({
        invoiceReference: generateInvoiceReference(),
        customerName: '',
        customerId: '',
        bookingReference: '',
        amount: '',
        paymentStatus: 'unpaid',
        dueDate: new Date().toISOString().slice(0, 10),
      });
      setTick((t) => t + 1);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-[0.18em] uppercase text-gold">Invoices</p>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">Invoices</h1>
          <p className="mt-1 text-sm text-muted">Manage customer invoices and payment status.</p>
        </div>
        <Button onClick={() => setShowCreate(true)} icon={<Plus className="h-4 w-4" />}>Create Invoice</Button>
      </div>

      <div className="rounded-2xl border border-line bg-white">
        <div className="border-b border-line p-4 sm:p-5">
          <div className="relative max-w-md">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search invoices..." className="h-11 w-full rounded-lg border border-line bg-white pl-10 pr-4 text-sm text-ink placeholder:text-slate-400 focus:border-gold focus:ring-2 focus:ring-gold/20 focus:outline-none" />
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="p-6"><EmptyState title="No invoices found" description="Invoices will appear here." /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-sm">
              <thead>
                <tr className="border-b border-line bg-slate-50/70 text-left text-xs uppercase tracking-wider text-muted">
                  <th className="px-5 py-3 font-semibold sm:px-6">Invoice</th>
                  <th className="px-5 py-3 font-semibold">Customer</th>
                  <th className="px-5 py-3 font-semibold">Booking</th>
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
                    <td className="px-5 py-4 text-ink">{inv.customerName}</td>
                    <td className="px-5 py-4 text-muted">{inv.bookingReference}</td>
                    <td className="px-5 py-4 font-medium text-ink">{inv.amount > 0 ? formatCurrency(inv.amount, inv.currency) : 'TBC'}</td>
                    <td className="px-5 py-4 text-muted whitespace-nowrap">{formatShortDate(inv.dueDate)}</td>
                    <td className="px-5 py-4"><PaymentStatusBadge status={inv.paymentStatus} /></td>
                    <td className="px-5 py-4 text-right">
                      <button onClick={() => openEdit(inv)} className="rounded-lg border border-line px-3 py-2 text-xs font-semibold text-navy hover:bg-slate-50">Edit</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal open={!!editing} onClose={() => setEditing(null)} title="Update invoice" description={editing?.invoiceReference}>
        {editing && (
          <div className="space-y-4">
            <Select label="Payment status" value={editStatus} onChange={(e) => setEditStatus(e.target.value as PaymentStatus)}>
              <option value="unpaid">Unpaid</option>
              <option value="awaiting_payment">Pending</option>
              <option value="paid">Paid</option>
              <option value="failed">Failed</option>
              <option value="refunded">Refunded</option>
            </Select>
            <Input label="Amount (NGN)" type="number" min={0} value={editAmount} onChange={(e) => setEditAmount(e.target.value)} />
            <div className="flex justify-end gap-3 pt-2">
              <Button variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
              <Button onClick={saveEdit} loading={saving}>{saving ? 'Saving...' : 'Save'}</Button>
            </div>
          </div>
        )}
      </Modal>

      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Create invoice" description="Create a manual invoice record.">
        <div className="space-y-4">
          <Input label="Invoice reference" value={form.invoiceReference} onChange={(e) => setForm({ ...form, invoiceReference: e.target.value })} />
          <Input label="Customer name" value={form.customerName} onChange={(e) => setForm({ ...form, customerName: e.target.value })} required />
          <Input label="Booking reference" value={form.bookingReference} onChange={(e) => setForm({ ...form, bookingReference: e.target.value })} required />
          <Input label="Amount (NGN)" type="number" min={0} value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
          <Input label="Due date" type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
          <Select label="Status" value={form.paymentStatus} onChange={(e) => setForm({ ...form, paymentStatus: e.target.value as PaymentStatus })}>
            <option value="unpaid">Unpaid</option>
            <option value="awaiting_payment">Pending</option>
            <option value="paid">Paid</option>
          </Select>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={() => setShowCreate(false)}>Cancel</Button>
            <Button onClick={handleCreate} loading={saving}>{saving ? 'Creating...' : 'Create Invoice'}</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
