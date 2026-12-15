import { useState } from 'react';
import { MapPin, Phone, Mail, Clock, ArrowUpRight, CheckCircle2, Send } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/common/Button';
import { siteConfig } from '@/config/site';
import { cn } from '@/utils/cn';

export function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const validate = () => {
    const next: Record<string, string> = {};
    if (!name.trim()) next.name = 'Full name is required.';
    if (!email.trim()) next.email = 'Email is required.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = 'Enter a valid email address.';
    if (!phone.trim()) next.phone = 'Phone number is required.';
    if (!subject.trim()) next.subject = 'Please select a subject.';
    if (!message.trim()) next.message = 'Please enter your message.';
    else if (message.trim().length < 10) next.message = 'Message should be at least 10 characters.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    await new Promise((r) => setTimeout(r, 900));
    try {
      const key = 'sureliner_enquiries';
      const existing = JSON.parse(localStorage.getItem(key) || '[]');
      existing.unshift({ name, email, phone, subject, message, createdAt: new Date().toISOString() });
      localStorage.setItem(key, JSON.stringify(existing.slice(0, 50)));
    } catch { /* ignore */ }
    setSubmitting(false);
    setSubmitted(true);
    setName(''); setEmail(''); setPhone(''); setSubject(''); setMessage('');
  };

  const fieldClass = (hasError: boolean) =>
    cn(
      'h-11 w-full rounded-lg border bg-white px-3.5 text-sm text-ink placeholder:text-slate-400 transition-colors',
      'focus:border-gold focus:ring-2 focus:ring-gold/20 focus:outline-none',
      hasError ? 'border-red-300' : 'border-line',
    );

  return (
    <div className="page-enter">
      <PageHeader
        eyebrow="Contact Us"
        title="We're here to help."
        description="Have a question about a booking, tracking, or payment? Get in touch with the Sureliner Logistics team."
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Contact' }]}
      />

      <section className="section-pad bg-white">
        <div className="container-page">
          <div className="grid gap-8 lg:grid-cols-3">
            {/* Contact cards */}
            <div className="rounded-2xl border border-line bg-surface/50 p-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy text-gold">
                <MapPin className="h-5 w-5" />
              </div>
              <h2 className="mt-4 text-base font-bold text-ink">Office address</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">{siteConfig.address.full}</p>
              <a
                href={siteConfig.mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-navy hover:text-gold-dark"
              >
                Open in Google Maps
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>

            <div className="rounded-2xl border border-line bg-surface/50 p-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy text-gold">
                <Phone className="h-5 w-5" />
              </div>
              <h2 className="mt-4 text-base font-bold text-ink">Phone</h2>
              <p className="mt-2 text-sm text-muted">Call us for bookings, tracking, or enquiries.</p>
              <a href={`tel:${siteConfig.phoneTel}`} className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-navy hover:text-gold-dark">
                {siteConfig.phone}
              </a>
            </div>

            <div className="rounded-2xl border border-line bg-surface/50 p-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy text-gold">
                <Mail className="h-5 w-5" />
              </div>
              <h2 className="mt-4 text-base font-bold text-ink">Email</h2>
              <p className="mt-2 text-sm text-muted">Send us a message and we'll respond as soon as possible.</p>
              <a href={`mailto:${siteConfig.email}`} className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-navy hover:text-gold-dark break-all">
                {siteConfig.email}
              </a>
            </div>
          </div>

          <div className="mt-12 grid gap-10 lg:grid-cols-12">
            {/* Form */}
            <div className="lg:col-span-7">
              <div className="rounded-2xl border border-line bg-white p-6 sm:p-8">
                <h2 className="text-xl font-bold text-ink">Send us a message</h2>
                <p className="mt-2 text-sm text-muted">Fill out the form below and our team will get back to you.</p>

                {submitted ? (
                  <div className="mt-8 rounded-2xl border border-emerald-200 bg-emerald-50 p-8 text-center">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                      <CheckCircle2 className="h-7 w-7" />
                    </div>
                    <h3 className="mt-4 text-lg font-semibold text-ink">Message received</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted">
                      Thank you for contacting Sureliner Logistics. This is a demo confirmation — in production, this message will be delivered to the Sureliner team.
                    </p>
                    <Button variant="outline" className="mt-6" onClick={() => setSubmitted(false)}>
                      Send another message
                    </Button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <label className="block">
                        <span className="mb-1.5 block text-sm font-medium text-ink">Full name <span className="text-red-500">*</span></span>
                        <input value={name} onChange={(e) => setName(e.target.value)} className={fieldClass(!!errors.name)} placeholder="Your full name" />
                        {errors.name && <span className="mt-1.5 block text-xs text-red-600">{errors.name}</span>}
                      </label>
                      <label className="block">
                        <span className="mb-1.5 block text-sm font-medium text-ink">Email address <span className="text-red-500">*</span></span>
                        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={fieldClass(!!errors.email)} placeholder="you@example.com" />
                        {errors.email && <span className="mt-1.5 block text-xs text-red-600">{errors.email}</span>}
                      </label>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <label className="block">
                        <span className="mb-1.5 block text-sm font-medium text-ink">Phone number <span className="text-red-500">*</span></span>
                        <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className={fieldClass(!!errors.phone)} placeholder="0800 000 0000" />
                        {errors.phone && <span className="mt-1.5 block text-xs text-red-600">{errors.phone}</span>}
                      </label>
                      <label className="block">
                        <span className="mb-1.5 block text-sm font-medium text-ink">Subject <span className="text-red-500">*</span></span>
                        <select value={subject} onChange={(e) => setSubject(e.target.value)} className={cn(fieldClass(!!errors.subject), 'appearance-none')}>
                          <option value="">Select a subject</option>
                          <option value="booking">Booking enquiry</option>
                          <option value="tracking">Tracking enquiry</option>
                          <option value="payment">Payment enquiry</option>
                          <option value="pricing">Pricing / quote</option>
                          <option value="partnership">Business / partnership</option>
                          <option value="other">Other</option>
                        </select>
                        {errors.subject && <span className="mt-1.5 block text-xs text-red-600">{errors.subject}</span>}
                      </label>
                    </div>
                    <label className="block">
                      <span className="mb-1.5 block text-sm font-medium text-ink">Message <span className="text-red-500">*</span></span>
                      <textarea
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        className={cn(fieldClass(!!errors.message), 'min-h-[150px] py-3')}
                        placeholder="Tell us how we can help..."
                      />
                      {errors.message && <span className="mt-1.5 block text-xs text-red-600">{errors.message}</span>}
                    </label>
                    <div className="flex flex-col gap-4 pt-2 sm:flex-row sm:items-center sm:justify-between">
                      <p className="text-xs text-muted">We'll only use your information to respond to your enquiry.</p>
                      <Button type="submit" loading={submitting} icon={<Send className="h-4 w-4" />}>
                        {submitting ? 'Sending...' : 'Send Message'}
                      </Button>
                    </div>
                  </form>
                )}
              </div>
            </div>

            {/* Side info + map */}
            <div className="lg:col-span-5 space-y-6">
              <div className="rounded-2xl border border-line bg-surface/50 p-6">
                <div className="flex items-center gap-3">
                  <Clock className="h-5 w-5 text-gold" />
                  <h3 className="text-base font-bold text-ink">Business hours</h3>
                </div>
                <div className="mt-4 space-y-3">
                  {siteConfig.businessHours.map((h) => (
                    <div key={h.day} className="flex items-center justify-between gap-4 border-b border-line/70 pb-3 last:border-0 last:pb-0 text-sm">
                      <span className="text-muted">{h.day}</span>
                      <span className="font-medium text-ink">{h.hours}</span>
                    </div>
                  ))}
                </div>
                <p className="mt-4 text-xs text-muted">* Hours may vary on public holidays. Please call to confirm.</p>
              </div>

              <div className="overflow-hidden rounded-2xl border border-line bg-white">
                <iframe
                  title="Sureliner Logistics location on Google Maps"
                  src={siteConfig.mapEmbedUrl}
                  className="h-[320px] w-full"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
