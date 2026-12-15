import { useState } from 'react';
import { Bell, Shield, Trash2, Info } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Modal } from '@/components/common/Modal';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { resetDemoData } from '@/services/adminService';
import { loadFromStorage, saveToStorage } from '@/services/storage';

interface Prefs {
  emailNotifications: boolean;
  shipmentUpdates: boolean;
  paymentAlerts: boolean;
}

const PREFS_KEY = 'customer_prefs';

export function CustomerSettings() {
  const { isDemoMode, logout } = useAuth();
  const toast = useToast();
  const [prefs, setPrefs] = useState<Prefs>(() =>
    loadFromStorage<Prefs>(PREFS_KEY, { emailNotifications: true, shipmentUpdates: true, paymentAlerts: true }),
  );
  const [showReset, setShowReset] = useState(false);

  const updatePref = (key: keyof Prefs, value: boolean) => {
    const next = { ...prefs, [key]: value };
    setPrefs(next);
    saveToStorage(PREFS_KEY, next);
    toast.success('Settings saved', 'Your preference has been updated.');
  };

  const handleReset = async () => {
    resetDemoData();
    setShowReset(false);
    toast.success('Demo data reset', 'Local demo data has been cleared.');
    await logout();
    window.location.href = '/';
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold tracking-[0.18em] uppercase text-gold">Settings</p>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">Settings</h1>
        <p className="mt-1 text-sm text-muted">Manage your account preferences.</p>
      </div>

      <div className="grid gap-6 max-w-4xl">
        <div className="rounded-2xl border border-line bg-white p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy/5 text-navy">
              <Bell className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-ink">Notification preferences</h2>
              <p className="text-sm text-muted">Choose what updates you want to receive (demo preferences).</p>
            </div>
          </div>
          <div className="mt-6 space-y-4">
            <ToggleRow
              label="Email notifications"
              description="Receive general account and service emails."
              checked={prefs.emailNotifications}
              onChange={(v) => updatePref('emailNotifications', v)}
            />
            <ToggleRow
              label="Shipment updates"
              description="Get notified when your shipment status changes."
              checked={prefs.shipmentUpdates}
              onChange={(v) => updatePref('shipmentUpdates', v)}
            />
            <ToggleRow
              label="Payment alerts"
              description="Get notified about payment confirmations and pending payments."
              checked={prefs.paymentAlerts}
              onChange={(v) => updatePref('paymentAlerts', v)}
            />
          </div>
        </div>

        <div className="rounded-2xl border border-line bg-white p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy/5 text-navy">
              <Shield className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-ink">Security</h2>
              <p className="text-sm text-muted">Account security options.</p>
            </div>
          </div>
          <div className="mt-6 space-y-4">
            <div className="flex flex-col gap-3 rounded-xl border border-line p-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-medium text-ink">Password</p>
                <p className="mt-1 text-sm text-muted">Reset your password using the forgot password flow.</p>
              </div>
              <a href="/forgot-password" className="inline-flex items-center justify-center rounded-lg border border-line px-4 py-2.5 text-sm font-semibold text-navy hover:bg-slate-50">
                Reset password
              </a>
            </div>
          </div>
        </div>

        {isDemoMode && (
          <div className="rounded-2xl border border-red-200 bg-white p-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-red-600">
                <Trash2 className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-ink">Demo data</h2>
                <p className="text-sm text-muted">Clear local demo data and reset the app to its initial state.</p>
              </div>
            </div>
            <div className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-800">
              <div className="flex items-start gap-2">
                <Info className="mt-0.5 h-4 w-4 shrink-0" />
                <p>This will clear demo bookings, payments, invoices, notifications, and local accounts from this browser, then sign you out.</p>
              </div>
            </div>
            <div className="mt-5">
              <Button variant="danger" onClick={() => setShowReset(true)} icon={<Trash2 className="h-4 w-4" />}>
                Reset Demo Data
              </Button>
            </div>
          </div>
        )}
      </div>

      <Modal
        open={showReset}
        onClose={() => setShowReset(false)}
        title="Reset demo data?"
        description="This will clear all locally stored demo data from this browser."
      >
        <p className="text-sm text-muted">This action cannot be undone. You will be signed out and the demo will return to its original state.</p>
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="outline" onClick={() => setShowReset(false)}>Cancel</Button>
          <Button variant="danger" onClick={handleReset}>Reset Data</Button>
        </div>
      </Modal>
    </div>
  );
}

function ToggleRow({ label, description, checked, onChange }: { label: string; description: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex items-start justify-between gap-4 rounded-xl border border-line p-4 cursor-pointer">
      <div>
        <p className="text-sm font-medium text-ink">{label}</p>
        <p className="mt-1 text-sm text-muted">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative mt-0.5 inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${checked ? 'bg-gold' : 'bg-slate-200'}`}
      >
        <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${checked ? 'translate-x-6' : 'translate-x-1'}`} />
      </button>
    </label>
  );
}
