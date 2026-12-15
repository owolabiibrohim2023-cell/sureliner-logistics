import { useState } from 'react';
import { Save, RotateCcw } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { Textarea } from '@/components/common/Textarea';
import { useToast } from '@/context/ToastContext';
import { loadFromStorage, saveToStorage } from '@/services/storage';
import { siteConfig } from '@/config/site';

interface SiteContent {
  heroEyebrow: string;
  heroHeadline: string;
  heroHeadlineAccent: string;
  heroSubtext: string;
  aboutTitle: string;
  aboutBody1: string;
  aboutBody2: string;
  contactIntro: string;
  phone: string;
  email: string;
  address: string;
}

const CONTENT_KEY = 'site_content';

const defaults: SiteContent = {
  heroEyebrow: 'Logistics made simple in Abuja',
  heroHeadline: 'Your Shipments.',
  heroHeadlineAccent: 'Moving Smarter.',
  heroSubtext: 'Book shipments, track deliveries and manage your logistics with a simpler, more reliable experience.',
  aboutTitle: 'A logistics partner built for everyday deliveries.',
  aboutBody1: 'Sureliner Logistics is a logistics and shipment services business based in Abuja, FCT. We help customers book shipments, make payments, and track deliveries through a simple, organised experience.',
  aboutBody2: 'Our focus is on clarity, convenience, and dependable service. From booking to delivery, we keep you informed at every step.',
  contactIntro: 'Have a question about a booking, delivery, or payment? Reach out to our team and we\'ll be happy to help.',
  phone: siteConfig.phone,
  email: siteConfig.email,
  address: siteConfig.address.full,
};

export function AdminContent() {
  const toast = useToast();
  const [content, setContent] = useState<SiteContent>(() => loadFromStorage<SiteContent>(CONTENT_KEY, defaults));
  const [saving, setSaving] = useState(false);

  const set = (key: keyof SiteContent, value: string) => setContent((c) => ({ ...c, [key]: value }));

  const save = async () => {
    setSaving(true);
    await new Promise((r) => setTimeout(r, 300));
    saveToStorage(CONTENT_KEY, content);
    setSaving(false);
    toast.success('Content saved', 'Website content has been saved locally. (Demo mode: content is stored in this browser.)');
  };

  const reset = () => {
    setContent(defaults);
    saveToStorage(CONTENT_KEY, defaults);
    toast.info('Content reset', 'Content has been reset to defaults.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-[0.18em] uppercase text-gold">Website Content</p>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">Manage website content</h1>
          <p className="mt-1 text-sm text-muted">Edit key website copy and contact information. Saved locally in demo mode.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={reset} icon={<RotateCcw className="h-4 w-4" />}>Reset Defaults</Button>
          <Button onClick={save} loading={saving} icon={<Save className="h-4 w-4" />}>{saving ? 'Saving...' : 'Save Content'}</Button>
        </div>
      </div>

      <div className="grid gap-6">
        <div className="rounded-2xl border border-line bg-white p-6">
          <h2 className="text-base font-bold text-ink">Hero section</h2>
          <p className="mt-1 text-sm text-muted">Main homepage hero content.</p>
          <div className="mt-5 grid gap-4">
            <Input label="Eyebrow" value={content.heroEyebrow} onChange={(e) => set('heroEyebrow', e.target.value)} />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Headline" value={content.heroHeadline} onChange={(e) => set('heroHeadline', e.target.value)} />
              <Input label="Headline accent (gold)" value={content.heroHeadlineAccent} onChange={(e) => set('heroHeadlineAccent', e.target.value)} />
            </div>
            <Textarea label="Subtext" value={content.heroSubtext} onChange={(e) => set('heroSubtext', e.target.value)} rows={3} />
          </div>
        </div>

        <div className="rounded-2xl border border-line bg-white p-6">
          <h2 className="text-base font-bold text-ink">About section</h2>
          <p className="mt-1 text-sm text-muted">About Sureliner content shown on the homepage and about page.</p>
          <div className="mt-5 grid gap-4">
            <Input label="About title" value={content.aboutTitle} onChange={(e) => set('aboutTitle', e.target.value)} />
            <Textarea label="About paragraph 1" value={content.aboutBody1} onChange={(e) => set('aboutBody1', e.target.value)} rows={4} />
            <Textarea label="About paragraph 2" value={content.aboutBody2} onChange={(e) => set('aboutBody2', e.target.value)} rows={3} />
          </div>
        </div>

        <div className="rounded-2xl border border-line bg-white p-6">
          <h2 className="text-base font-bold text-ink">Contact information</h2>
          <p className="mt-1 text-sm text-muted">Primary contact details displayed across the website.</p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Input label="Phone" value={content.phone} onChange={(e) => set('phone', e.target.value)} />
            <Input label="Email" value={content.email} onChange={(e) => set('email', e.target.value)} />
            <div className="sm:col-span-2">
              <Input label="Address" value={content.address} onChange={(e) => set('address', e.target.value)} />
            </div>
            <div className="sm:col-span-2">
              <Textarea label="Contact intro" value={content.contactIntro} onChange={(e) => set('contactIntro', e.target.value)} rows={3} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <p><strong>Demo note:</strong> This content editor saves to local browser storage. In production, connect it to Firestore or a CMS so changes persist across devices and are reflected on the public website automatically.</p>
        </div>
      </div>
    </div>
  );
}
