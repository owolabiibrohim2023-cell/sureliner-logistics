import { useMemo, useState } from 'react';
import { Save, Plus, Trash2, Info } from 'lucide-react';
import { getPricingConfig, savePricingConfig, getPricingSettings, savePricingSettings } from '@/services/configService';
import type { PricingSettings } from '@/services/configService';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { Textarea } from '@/components/common/Textarea';
import { Modal } from '@/components/common/Modal';
import { useToast } from '@/context/ToastContext';
import type { PricingConfig } from '@/types';

export function AdminPricing() {
  const toast = useToast();
  const [tick, setTick] = useState(0);
  const pricing = useMemo(() => getPricingConfig(), [tick]);
  const [settings, setSettings] = useState<PricingSettings>(() => getPricingSettings());
  const [editing, setEditing] = useState<PricingConfig | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [newItem, setNewItem] = useState<PricingConfig>({ id: '', name: '', description: '', basePrice: 0, perKg: 0, active: true });

  const persistPricing = (next: PricingConfig[]) => {
    savePricingConfig(next);
    setTick((t) => t + 1);
  };

  const saveSettings = () => {
    savePricingSettings(settings);
    toast.success('Pricing settings saved', 'Your pricing settings have been updated.');
  };

  const saveEdit = () => {
    if (!editing) return;
    if (!editing.name.trim()) {
      toast.error('Name required', 'Shipping method name is required.');
      return;
    }
    persistPricing(pricing.map((p) => (p.id === editing.id ? { ...editing } : p)));
    setEditing(null);
    toast.success('Pricing updated', 'Shipping method has been updated.');
  };

  const handleCreate = () => {
    if (!newItem.name.trim()) {
      toast.error('Name required', 'Shipping method name is required.');
      return;
    }
    const id = newItem.id.trim() || newItem.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    persistPricing([...pricing, { ...newItem, id }]);
    setShowCreate(false);
    setNewItem({ id: '', name: '', description: '', basePrice: 0, perKg: 0, active: true });
    toast.success('Shipping method added', 'New shipping method has been created.');
  };

  const remove = (id: string) => {
    persistPricing(pricing.filter((p) => p.id !== id));
    toast.success('Removed', 'Shipping method removed.');
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold tracking-[0.18em] uppercase text-gold">Pricing</p>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">Pricing configuration</h1>
        <p className="mt-1 text-sm text-muted">Configure shipping methods and pricing. Keep pricing disabled until real prices are confirmed.</p>
      </div>

      <div className="rounded-2xl border border-line bg-white p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy/5 text-navy">
            <Info className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-ink">Pricing settings</h2>
            <p className="text-sm text-muted">Control how pricing is displayed to customers.</p>
          </div>
        </div>
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <label className="flex items-start gap-3 rounded-xl border border-line p-4 cursor-pointer sm:col-span-2">
            <input
              type="checkbox"
              checked={settings.pricingEnabled}
              onChange={(e) => setSettings({ ...settings, pricingEnabled: e.target.checked })}
              className="mt-0.5 h-4 w-4 accent-[#F3A72F]"
            />
            <div>
              <p className="text-sm font-medium text-ink">Enable pricing estimates</p>
              <p className="mt-1 text-sm text-muted">When enabled, the booking flow will show calculated estimates based on the rates below. Only enable this when real prices have been configured.</p>
            </div>
          </label>
          <Input label="Currency code" value={settings.currency} onChange={(e) => setSettings({ ...settings, currency: e.target.value })} />
          <Input label="Currency symbol" value={settings.currencySymbol} onChange={(e) => setSettings({ ...settings, currencySymbol: e.target.value })} />
          <div className="sm:col-span-2">
            <Textarea label="Pricing note (shown to customers)" value={settings.pricingNote} onChange={(e) => setSettings({ ...settings, pricingNote: e.target.value })} rows={3} />
          </div>
        </div>
        <div className="mt-5 flex justify-end">
          <Button onClick={saveSettings} icon={<Save className="h-4 w-4" />}>Save Settings</Button>
        </div>
      </div>

      <div className="flex items-center justify-between gap-4">
        <h2 className="text-lg font-bold text-ink">Shipping methods</h2>
        <Button variant="outline" onClick={() => setShowCreate(true)} icon={<Plus className="h-4 w-4" />}>Add Method</Button>
      </div>

      <div className="grid gap-4">
        {pricing.map((item) => (
          <div key={item.id} className="rounded-2xl border border-line bg-white p-5 sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <div className="flex items-center gap-3">
                  <h3 className="text-base font-bold text-ink">{item.name}</h3>
                  <span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ${item.active ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200' : 'bg-slate-100 text-slate-600 ring-1 ring-slate-200'}`}>
                    {item.active ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <p className="mt-2 text-sm text-muted">{item.description}</p>
                <div className="mt-3 flex flex-wrap gap-4 text-sm">
                  <span className="text-muted">Base price: <span className="font-medium text-ink">₦{item.basePrice.toLocaleString()}</span></span>
                  <span className="text-muted">Per kg: <span className="font-medium text-ink">₦{item.perKg.toLocaleString()}</span></span>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button onClick={() => setEditing({ ...item })} className="rounded-lg border border-line px-3 py-2 text-xs font-semibold text-navy hover:bg-slate-50">Edit</button>
                <button onClick={() => remove(item.id)} className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Modal open={!!editing} onClose={() => setEditing(null)} title="Edit shipping method" description="Update pricing and details for this method.">
        {editing && (
          <div className="space-y-4">
            <Input label="Name" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
            <Textarea label="Description" value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} rows={3} />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Base price (NGN)" type="number" min={0} value={editing.basePrice} onChange={(e) => setEditing({ ...editing, basePrice: Number(e.target.value) })} />
              <Input label="Per kg (NGN)" type="number" min={0} value={editing.perKg} onChange={(e) => setEditing({ ...editing, perKg: Number(e.target.value) })} />
            </div>
            <label className="flex items-center gap-3 text-sm text-ink">
              <input type="checkbox" checked={editing.active} onChange={(e) => setEditing({ ...editing, active: e.target.checked })} className="h-4 w-4 accent-[#F3A72F]" />
              Active (available for selection)
            </label>
            <div className="flex justify-end gap-3 pt-2">
              <Button variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
              <Button onClick={saveEdit} icon={<Save className="h-4 w-4" />}>Save</Button>
            </div>
          </div>
        )}
      </Modal>

      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Add shipping method">
        <div className="space-y-4">
          <Input label="Name" value={newItem.name} onChange={(e) => setNewItem({ ...newItem, name: e.target.value })} />
          <Textarea label="Description" value={newItem.description} onChange={(e) => setNewItem({ ...newItem, description: e.target.value })} rows={3} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Base price (NGN)" type="number" min={0} value={newItem.basePrice} onChange={(e) => setNewItem({ ...newItem, basePrice: Number(e.target.value) })} />
            <Input label="Per kg (NGN)" type="number" min={0} value={newItem.perKg} onChange={(e) => setNewItem({ ...newItem, perKg: Number(e.target.value) })} />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={() => setShowCreate(false)}>Cancel</Button>
            <Button onClick={handleCreate} icon={<Plus className="h-4 w-4" />}>Add Method</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
