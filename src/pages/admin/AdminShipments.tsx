import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Filter, Plus, Eye, Pencil } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Modal } from '@/components/common/Modal';
import { Input } from '@/components/common/Input';
import { Select } from '@/components/common/Select';
import { Textarea } from '@/components/common/Textarea';
import { ShipmentStatusBadge, PaymentStatusBadge } from '@/components/common/Badge';
import { EmptyState } from '@/components/common/EmptyState';
import { useToast } from '@/context/ToastContext';
import { getAllShipments, createBooking } from '@/services/shipmentService';
import { formatShortDate } from '@/utils/format';
import { SHIPMENT_STATUS_LABELS, NIGERIAN_STATES, PACKAGE_CATEGORIES } from '@/utils/constants';
import type { ShipmentStatus } from '@/types';

const statusOptions: Array<{ value: 'all' | ShipmentStatus; label: string }> = [
  { value: 'all', label: 'All statuses' },
  ...Object.entries(SHIPMENT_STATUS_LABELS).map(([value, label]) => ({ value: value as ShipmentStatus, label })),
];

const emptyForm = {
  senderFullName: '',
  senderPhone: '',
  senderEmail: '',
  senderAddress: '',
  senderCity: 'Abuja',
  senderState: 'FCT - Abuja',
  senderCountry: 'Nigeria',
  receiverFullName: '',
  receiverPhone: '',
  receiverEmail: '',
  receiverAddress: '',
  receiverCity: '',
  receiverState: '',
  receiverCountry: 'Nigeria',
  packageDescription: '',
  packageCategory: '',
  weight: '',
  quantity: 1,
  dimensions: '',
  specialInstructions: '',
  shippingMethod: 'standard',
  pickupPreference: 'dropoff' as const,
  deliveryPreference: 'door_delivery' as const,
};

export function AdminShipments() {
  const toast = useToast();
  const [tick, setTick] = useState(0);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<'all' | ShipmentStatus>('all');
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [creating, setCreating] = useState(false);
  const [formError, setFormError] = useState('');

  const shipments = useMemo(() => getAllShipments(), [tick]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return shipments.filter((s) => {
      const matchesStatus = status === 'all' || s.status === status;
      const matchesQuery =
        !q ||
        [s.trackingNumber, s.bookingReference, s.sender.fullName, s.receiver.fullName, s.receiver.city, s.sender.phone]
          .some((v) => v.toLowerCase().includes(q));
      return matchesStatus && matchesQuery;
    });
  }, [shipments, query, status]);

  const set = (key: string, value: any) => setForm((f) => ({ ...f, [key]: value }));

  const handleCreate = async () => {
    setFormError('');
    // minimal validation
    const required: Array<[string, string]> = [
      ['senderFullName', 'Sender name'],
      ['senderPhone', 'Sender phone'],
      ['senderEmail', 'Sender email'],
      ['senderAddress', 'Sender address'],
      ['senderCity', 'Sender city'],
      ['senderState', 'Sender state'],
      ['receiverFullName', 'Receiver name'],
      ['receiverPhone', 'Receiver phone'],
      ['receiverAddress', 'Receiver address'],
      ['receiverCity', 'Receiver city'],
      ['receiverState', 'Receiver state'],
      ['packageDescription', 'Package description'],
      ['packageCategory', 'Package category'],
      ['weight', 'Weight'],
    ];
    for (const [key, label] of required) {
      if (!String((form as any)[key]).trim()) {
        setFormError(`${label} is required.`);
        return;
      }
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.senderEmail)) {
      setFormError('Enter a valid sender email address.');
      return;
    }
    setCreating(true);
    try {
      await new Promise((r) => setTimeout(r, 500));
      createBooking({
        sender: {
          fullName: form.senderFullName, phone: form.senderPhone, email: form.senderEmail,
          address: form.senderAddress, city: form.senderCity, state: form.senderState, country: form.senderCountry,
        },
        receiver: {
          fullName: form.receiverFullName, phone: form.receiverPhone, email: form.receiverEmail || undefined,
          address: form.receiverAddress, city: form.receiverCity, state: form.receiverState, country: form.receiverCountry,
        },
        package: {
          description: form.packageDescription, category: form.packageCategory, weight: form.weight,
          quantity: Number(form.quantity) || 1, dimensions: form.dimensions || undefined, specialInstructions: form.specialInstructions || undefined,
        },
        shippingMethod: form.shippingMethod,
        pickupPreference: form.pickupPreference,
        deliveryPreference: form.deliveryPreference === 'door_delivery' ? 'door_delivery' : 'pickup_point',
        termsAccepted: true,
        termsAcceptedAt: new Date().toISOString(),
      }, 'admin-created');
      toast.success('Shipment created', 'The shipment record was created successfully.');
      setShowCreate(false);
      setForm(emptyForm);
      setTick((t) => t + 1);
    } catch (err: any) {
      setFormError(err?.message || 'Could not create shipment.');
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-[0.18em] uppercase text-gold">Shipments</p>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">All shipments</h1>
          <p className="mt-1 text-sm text-muted">View, create, and manage shipment bookings.</p>
        </div>
        <Button onClick={() => setShowCreate(true)} icon={<Plus className="h-4 w-4" />}>
          Create Shipment
        </Button>
      </div>

      <div className="rounded-2xl border border-line bg-white">
        <div className="border-b border-line p-4 sm:p-5">
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search tracking, booking ref, customer..."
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
              title="No shipments found"
              description={shipments.length === 0 ? 'Create a shipment record to get started.' : 'Try adjusting your search or filter.'}
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] text-sm">
              <thead>
                <tr className="border-b border-line bg-slate-50/70 text-left text-xs uppercase tracking-wider text-muted">
                  <th className="px-5 py-3 font-semibold sm:px-6">Tracking / Ref</th>
                  <th className="px-5 py-3 font-semibold">Sender</th>
                  <th className="px-5 py-3 font-semibold">Receiver</th>
                  <th className="px-5 py-3 font-semibold">Route</th>
                  <th className="px-5 py-3 font-semibold">Date</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold">Payment</th>
                  <th className="px-5 py-3 font-semibold text-right">Actions</th>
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
                      <p className="font-medium text-ink">{s.sender.fullName}</p>
                      <p className="mt-0.5 text-xs text-muted">{s.sender.phone}</p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-medium text-ink">{s.receiver.fullName}</p>
                      <p className="mt-0.5 text-xs text-muted">{s.receiver.phone}</p>
                    </td>
                    <td className="px-5 py-4 text-muted whitespace-nowrap">{s.sender.city} → {s.receiver.city}</td>
                    <td className="px-5 py-4 text-muted whitespace-nowrap">{formatShortDate(s.createdAt)}</td>
                    <td className="px-5 py-4"><ShipmentStatusBadge status={s.status} /></td>
                    <td className="px-5 py-4"><PaymentStatusBadge status={s.paymentStatus} /></td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <Link to={`/admin/shipments/${s.id}`} className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-2 text-xs font-semibold text-navy hover:bg-slate-50">
                          <Eye className="h-3.5 w-3.5" />
                          View
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Create shipment record" description="Create a new shipment booking record. A tracking number and booking reference will be generated." size="lg">
        {formError && <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{formError}</div>}
        <div className="max-h-[65vh] overflow-y-auto pr-1 space-y-6">
          <div>
            <h3 className="text-sm font-bold text-ink">Sender</h3>
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              <Input label="Full name" required value={form.senderFullName} onChange={(e) => set('senderFullName', e.target.value)} />
              <Input label="Phone" required value={form.senderPhone} onChange={(e) => set('senderPhone', e.target.value)} />
              <Input label="Email" type="email" required value={form.senderEmail} onChange={(e) => set('senderEmail', e.target.value)} />
              <Input label="Address" required value={form.senderAddress} onChange={(e) => set('senderAddress', e.target.value)} />
              <Input label="City" required value={form.senderCity} onChange={(e) => set('senderCity', e.target.value)} />
              <Select label="State" required value={form.senderState} onChange={(e) => set('senderState', e.target.value)} placeholder="Select state">
                {NIGERIAN_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
              </Select>
            </div>
          </div>
          <div>
            <h3 className="text-sm font-bold text-ink">Receiver</h3>
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              <Input label="Full name" required value={form.receiverFullName} onChange={(e) => set('receiverFullName', e.target.value)} />
              <Input label="Phone" required value={form.receiverPhone} onChange={(e) => set('receiverPhone', e.target.value)} />
              <Input label="Email (optional)" type="email" value={form.receiverEmail} onChange={(e) => set('receiverEmail', e.target.value)} />
              <Input label="Address" required value={form.receiverAddress} onChange={(e) => set('receiverAddress', e.target.value)} />
              <Input label="City" required value={form.receiverCity} onChange={(e) => set('receiverCity', e.target.value)} />
              <Select label="State" required value={form.receiverState} onChange={(e) => set('receiverState', e.target.value)} placeholder="Select state">
                {NIGERIAN_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
              </Select>
            </div>
          </div>
          <div>
            <h3 className="text-sm font-bold text-ink">Package</h3>
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Textarea label="Description" required value={form.packageDescription} onChange={(e) => set('packageDescription', e.target.value)} rows={2} />
              </div>
              <Select label="Category" required value={form.packageCategory} onChange={(e) => set('packageCategory', e.target.value)} placeholder="Select category">
                {PACKAGE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </Select>
              <Select label="Weight" required value={form.weight} onChange={(e) => set('weight', e.target.value)} placeholder="Select weight">
                {['0 – 1 kg', '1 – 5 kg', '5 – 10 kg', '10 – 20 kg', '20 – 50 kg', '50+ kg'].map((w) => <option key={w} value={w}>{w}</option>)}
              </Select>
              <Input label="Quantity" type="number" min={1} value={form.quantity} onChange={(e) => set('quantity', Number(e.target.value))} />
              <Select label="Shipping method" value={form.shippingMethod} onChange={(e) => set('shippingMethod', e.target.value)}>
                <option value="standard">Standard Delivery</option>
                <option value="express">Express Delivery</option>
                <option value="same-day">Same-Day (Where Available)</option>
              </Select>
            </div>
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-3 border-t border-line pt-5">
          <Button variant="outline" onClick={() => setShowCreate(false)}>Cancel</Button>
          <Button onClick={handleCreate} loading={creating} icon={<Plus className="h-4 w-4" />}>
            {creating ? 'Creating...' : 'Create Shipment'}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
