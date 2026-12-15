import { useMemo, useState } from 'react';
import { Plus, Save, Trash2 } from 'lucide-react';
import { getServicesConfig, saveServicesConfig } from '@/services/configService';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { Textarea } from '@/components/common/Textarea';
import { Modal } from '@/components/common/Modal';
import { useToast } from '@/context/ToastContext';
import type { ServiceConfig } from '@/types';

export function AdminServices() {
  const toast = useToast();
  const [tick, setTick] = useState(0);
  const services = useMemo(() => getServicesConfig(), [tick]);
  const [editing, setEditing] = useState<ServiceConfig | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [newService, setNewService] = useState<ServiceConfig>({ id: '', name: '', description: '', icon: 'Package', active: true });

  const persist = (next: ServiceConfig[]) => {
    saveServicesConfig(next);
    setTick((t) => t + 1);
  };

  const toggleActive = (id: string) => {
    persist(services.map((s) => (s.id === id ? { ...s, active: !s.active } : s)));
    toast.success('Service updated', 'Service visibility has been updated.');
  };

  const saveEdit = () => {
    if (!editing) return;
    if (!editing.name.trim()) {
      toast.error('Name required', 'Service name is required.');
      return;
    }
    persist(services.map((s) => (s.id === editing.id ? { ...editing } : s)));
    setEditing(null);
    toast.success('Service saved', 'Service details have been updated.');
  };

  const handleCreate = () => {
    if (!newService.name.trim()) {
      toast.error('Name required', 'Service name is required.');
      return;
    }
    const id = newService.id.trim() || newService.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    persist([...services, { ...newService, id }]);
    setShowCreate(false);
    setNewService({ id: '', name: '', description: '', icon: 'Package', active: true });
    toast.success('Service added', 'New service has been added.');
  };

  const remove = (id: string) => {
    persist(services.filter((s) => s.id !== id));
    toast.success('Service removed', 'Service has been removed.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-[0.18em] uppercase text-gold">Services</p>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">Service configuration</h1>
          <p className="mt-1 text-sm text-muted">Manage the services shown on your website.</p>
        </div>
        <Button onClick={() => setShowCreate(true)} icon={<Plus className="h-4 w-4" />}>Add Service</Button>
      </div>

      <div className="grid gap-4">
        {services.map((service) => (
          <div key={service.id} className="rounded-2xl border border-line bg-white p-5 sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <div className="flex items-center gap-3">
                  <h2 className="text-base font-bold text-ink">{service.name}</h2>
                  <span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ${service.active ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200' : 'bg-slate-100 text-slate-600 ring-1 ring-slate-200'}`}>
                    {service.active ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-muted">{service.description}</p>
                <p className="mt-2 text-xs text-slate-400">ID: {service.id} · Icon: {service.icon}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button onClick={() => toggleActive(service.id)} className="rounded-lg border border-line px-3 py-2 text-xs font-semibold text-navy hover:bg-slate-50">
                  {service.active ? 'Deactivate' : 'Activate'}
                </button>
                <button onClick={() => setEditing({ ...service })} className="rounded-lg border border-line px-3 py-2 text-xs font-semibold text-navy hover:bg-slate-50">
                  Edit
                </button>
                <button onClick={() => remove(service.id)} className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Modal open={!!editing} onClose={() => setEditing(null)} title="Edit service" description="Update the service details shown on the website.">
        {editing && (
          <div className="space-y-4">
            <Input label="Name" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
            <Textarea label="Description" value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} rows={4} />
            <Input label="Icon name (Lucide)" value={editing.icon} onChange={(e) => setEditing({ ...editing, icon: e.target.value })} hint="e.g. Package, Truck, MapPin, LocateFixed, Box, Headphones" />
            <label className="flex items-center gap-3 text-sm text-ink">
              <input type="checkbox" checked={editing.active} onChange={(e) => setEditing({ ...editing, active: e.target.checked })} className="h-4 w-4 accent-[#F3A72F]" />
              Active (visible on website)
            </label>
            <div className="flex justify-end gap-3 pt-2">
              <Button variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
              <Button onClick={saveEdit} icon={<Save className="h-4 w-4" />}>Save</Button>
            </div>
          </div>
        )}
      </Modal>

      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Add service" description="Add a new service to the website.">
        <div className="space-y-4">
          <Input label="Name" value={newService.name} onChange={(e) => setNewService({ ...newService, name: e.target.value })} />
          <Textarea label="Description" value={newService.description} onChange={(e) => setNewService({ ...newService, description: e.target.value })} rows={4} />
          <Input label="Icon name (Lucide)" value={newService.icon} onChange={(e) => setNewService({ ...newService, icon: e.target.value })} />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={() => setShowCreate(false)}>Cancel</Button>
            <Button onClick={handleCreate} icon={<Plus className="h-4 w-4" />}>Add Service</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
