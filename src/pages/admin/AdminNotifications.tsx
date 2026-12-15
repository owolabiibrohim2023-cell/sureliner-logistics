import { useMemo, useState } from 'react';
import { Bell, Plus, Send } from 'lucide-react';
import { getAllNotifications, createNotification } from '@/services/shipmentService';
import { getAdminCustomers } from '@/services/adminService';
import { EmptyState } from '@/components/common/EmptyState';
import { Modal } from '@/components/common/Modal';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { Select } from '@/components/common/Select';
import { Textarea } from '@/components/common/Textarea';
import { useToast } from '@/context/ToastContext';
import { formatRelativeTime } from '@/utils/format';
import type { Notification } from '@/types';

export function AdminNotifications() {
  const toast = useToast();
  const [tick, setTick] = useState(0);
  const [showCreate, setShowCreate] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    userId: 'demo-customer-001',
    title: '',
    message: '',
    type: 'system' as Notification['type'],
  });

  const notifications = useMemo(() => getAllNotifications(), [tick]);
  const customers = useMemo(() => getAdminCustomers(), []);

  const handleSend = async () => {
    if (!form.title.trim() || !form.message.trim()) {
      toast.error('Missing fields', 'Title and message are required.');
      return;
    }
    setSaving(true);
    try {
      await new Promise((r) => setTimeout(r, 300));
      createNotification({
        userId: form.userId === 'all-demo' ? 'demo-customer-001' : form.userId,
        title: form.title.trim(),
        message: form.message.trim(),
        type: form.type,
      });
      toast.success('Notification sent', 'The notification was created.');
      setShowCreate(false);
      setForm({ userId: 'demo-customer-001', title: '', message: '', type: 'system' });
      setTick((t) => t + 1);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-[0.18em] uppercase text-gold">Notifications</p>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">Notifications</h1>
          <p className="mt-1 text-sm text-muted">View and send notifications to customers (demo).</p>
        </div>
        <Button onClick={() => setShowCreate(true)} icon={<Plus className="h-4 w-4" />}>Send Notification</Button>
      </div>

      <div className="rounded-2xl border border-line bg-white">
        {notifications.length === 0 ? (
          <div className="p-6">
            <EmptyState icon={<Bell className="h-6 w-6" />} title="No notifications" description="Notifications will appear here." />
          </div>
        ) : (
          <div className="divide-y divide-line">
            {notifications.map((n) => (
              <div key={n.id} className="flex gap-4 p-5 sm:p-6">
                <div className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${n.read ? 'bg-slate-100 text-slate-500' : 'bg-gold/10 text-gold-dark'}`}>
                  <Bell className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-ink">{n.title}</p>
                      <p className="mt-1 text-sm text-muted">{n.message}</p>
                    </div>
                    <span className="text-xs text-slate-400 whitespace-nowrap">{formatRelativeTime(n.createdAt)}</span>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-3 text-xs text-muted">
                    <span>User: {n.userId}</span>
                    <span className="capitalize">Type: {n.type}</span>
                    <span>{n.read ? 'Read' : 'Unread'}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Send notification" description="Create a notification for a customer (demo).">
        <div className="space-y-4">
          <Select label="Recipient" value={form.userId} onChange={(e) => setForm({ ...form, userId: e.target.value })}>
            <option value="demo-customer-001">Adewale Johnson (demo customer)</option>
            {customers.filter((c) => c.id !== 'demo-customer-001').map((c) => (
              <option key={c.id} value={c.id}>{c.name} ({c.id})</option>
            ))}
            <option value="all-demo">All (demo - creates for demo customer)</option>
          </Select>
          <Select label="Type" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as Notification['type'] })}>
            <option value="system">System</option>
            <option value="shipment">Shipment</option>
            <option value="payment">Payment</option>
            <option value="account">Account</option>
          </Select>
          <Input label="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Notification title" />
          <Textarea label="Message" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Write the notification message..." rows={4} />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" onClick={() => setShowCreate(false)}>Cancel</Button>
            <Button onClick={handleSend} loading={saving} icon={<Send className="h-4 w-4" />}>
              {saving ? 'Sending...' : 'Send'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
