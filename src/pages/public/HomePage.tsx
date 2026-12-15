import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Search,
  CreditCard,
  Package,
  MapPin,
  ShieldCheck,
  Clock,
  ChevronDown,
  ChevronUp,
  Phone,
  Mail,
  CheckCircle2,
  Truck,
  ClipboardList,
  Wallet,
  LocateFixed,
  Box,
  Headphones,
  ArrowUpRight,
} from 'lucide-react';
import { Button, LinkButton } from '@/components/common/Button';
import { siteConfig } from '@/config/site';
import { getServicesConfig } from '@/services/configService';
import { cn } from '@/utils/cn';
import { FaqAccordion } from '@/components/common/FaqAccordion';
import { faqs } from '@/config/faq';
import { loadFromStorage } from '@/services/storage';
import { carriers, FALLBACK_TRACKER } from '@/config/carriers';

const heroImage = '/images/hero-delivery-sureliner.jpg';

export function HomePage() {
  return (
    <div className="page-enter">
      <HeroSection />
      <TrustBar />
      <AboutPreview />
      <ServicesSection />
      <HowItWorks />
      <TrackingPromo />
      <WhyChoose />
      <FaqSection />
      <ContactSection />
      <CtaBanner />
    </div>
  );
}

function HeroSection() {
  const [trackingNumber, setTrackingNumber] = useState('');
  const [carrier, setCarrier] = useState('');
  const [trackingError, setTrackingError] = useState('');
  const [isTracking, setIsTracking] = useState(false);
  const navigate = useNavigate();
  const content = loadFromStorage<any>('site_content', null);

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault();
    const value = trackingNumber.trim();
    if (!carrier) {
      setTrackingError('Please select a carrier.');
      return;
    }
    if (!value) {
      setTrackingError('Please enter a tracking number.');
      return;
    }
    if (value.length < 5) {
      setTrackingError('Tracking number looks too short. Please check and try again.');
      return;
    }
    setTrackingError('');
    setIsTracking(true);
    // Small delay for a polished feel, then navigate
    window.setTimeout(() => {
      navigate(`/track-shipment?carrier=${encodeURIComponent(carrier)}&tn=${encodeURIComponent(value)}`);
      setIsTracking(false);
    }, 450);
  };

  return (
    <section className="relative overflow-hidden bg-navy text-white">
      {/* Background layers */}
      <div className="hero-pattern absolute inset-0" />
      <div className="absolute top-0 right-0 h-[500px] w-[500px] translate-x-1/4 -translate-y-1/4 rounded-full bg-gold/10 blur-3xl" />
      <div className="absolute bottom-0 left-0 h-72 w-72 -translate-x-1/4 translate-y-1/4 rounded-full bg-white/5 blur-3xl" />

      <div className="container-page relative">
        <div className="grid min-h-[calc(100svh-78px)] items-center gap-10 py-10 lg:grid-cols-2 lg:gap-12 lg:py-12">
          {/* Left */}
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold tracking-[0.14em] uppercase text-gold-light">
              <span className="h-1.5 w-1.5 rounded-full bg-gold" />
              {content?.heroEyebrow || 'Abuja, Nigeria · International Shipping'}
            </div>

            <h1 className="mt-6 text-4xl font-extrabold leading-[1.08] tracking-tight text-balance sm:text-5xl lg:text-[3.5rem] xl:text-6xl">
              {content?.heroHeadline || 'Reliable. Fast.'}
              <span className="block text-gold">{content?.heroHeadlineAccent || 'Secure Logistics.'}</span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-white/75 sm:text-lg">
              {content?.heroSubtext || 'Sureliner Logistics helps you book international shipments, confirm payments securely, and track deliveries through official carrier systems — with your parcel as our priority.'}
            </p>

            {/* Tracking input */}
            <div className="mt-8">
              <p className="mb-2 block text-sm font-medium text-white/85">
                Track your shipment
              </p>
              <form onSubmit={handleTrack} className="grid gap-3 sm:grid-cols-[minmax(0,220px)_minmax(0,1fr)_auto] sm:gap-0">
                <div className="relative">
                  <label htmlFor="hero-carrier" className="sr-only">Carrier</label>
                  <select
                    id="hero-carrier"
                    value={carrier}
                    onChange={(e) => { setCarrier(e.target.value); if (trackingError) setTrackingError(''); }}
                    className={cn(
                      'h-[52px] w-full rounded-xl border bg-white px-4 text-sm text-ink shadow-sm',
                      'focus:border-gold focus:ring-2 focus:ring-gold/30 focus:outline-none',
                      'sm:rounded-r-none sm:border-r-0',
                      trackingError && !carrier ? 'border-red-300' : 'border-white/20',
                    )}
                  >
                    <option value="">Select carrier</option>
                    {carriers.filter((c) => c.active).map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                    <option value={FALLBACK_TRACKER.id}>17TRACK (Universal)</option>
                  </select>
                </div>
                <div className="relative">
                  <label htmlFor="hero-tracking" className="sr-only">Tracking number</label>
                  <Search className="pointer-events-none absolute top-1/2 left-4 h-[18px] w-[18px] -translate-y-1/2 text-slate-400" />
                  <input
                    id="hero-tracking"
                    type="text"
                    value={trackingNumber}
                    onChange={(e) => {
                      setTrackingNumber(e.target.value);
                      if (trackingError) setTrackingError('');
                    }}
                    placeholder="Enter tracking number"
                    className={cn(
                      'h-[52px] w-full rounded-xl border bg-white py-3 pr-4 pl-11 text-sm text-ink placeholder:text-slate-400 shadow-sm',
                      'focus:border-gold focus:ring-2 focus:ring-gold/30 focus:outline-none',
                      'sm:rounded-none sm:border-r-0',
                      trackingError && trackingNumber.trim().length < 5 ? 'border-red-300' : 'border-white/20',
                    )}
                    autoComplete="off"
                    spellCheck={false}
                  />
                </div>
                <button
                  type="submit"
                  disabled={isTracking}
                  className={cn(
                    'inline-flex h-[52px] items-center justify-center gap-2 rounded-xl bg-gold px-7 text-sm font-semibold text-navy transition-all',
                    'hover:bg-gold-dark disabled:opacity-70 sm:rounded-l-none',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-navy',
                  )}
                >
                  {isTracking ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-navy/30 border-t-navy" />
                      Tracking...
                    </>
                  ) : (
                    <>
                      Track
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </form>
              {trackingError && (
                <p className="mt-2 text-sm text-red-300" role="alert">
                  {trackingError}
                </p>
              )}
              <p className="mt-2 text-xs text-white/45">
                Demo: <button type="button" className="underline decoration-white/30 underline-offset-2 hover:text-white/70" onClick={() => { setCarrier('dhl'); setTrackingNumber('1234567890'); }}>DHL 1234567890</button> <span className="text-white/30">·</span> Track via DHL, FedEx, UPS, Aramex & more. Carrier tracking is issued after payment confirmation and processing.
              </p>
            </div>

            {/* Primary actions */}
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
              <LinkButton
                to="/book"
                variant="primary"
                size="lg"
                icon={<Package className="h-4 w-4" />}
                className="sm:min-w-[180px]"
              >
                Book Shipment
              </LinkButton>
              <LinkButton
                to="/pay"
                variant="outline"
                size="lg"
                icon={<CreditCard className="h-4 w-4" />}
                className="border-white/25 text-white hover:bg-white/10 hover:text-white hover:border-white/40 sm:min-w-[160px]"
              >
                Pay Now
              </LinkButton>
            </div>

            {/* Quick trust points */}
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm text-white/65">
              <span className="inline-flex items-center gap-2">
                <MapPin className="h-4 w-4 text-gold" />
                Based in Abuja, Nigeria
              </span>
              <span className="inline-flex items-center gap-2">
                <LocateFixed className="h-4 w-4 text-gold" />
                Shipment tracking updates
              </span>
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-gold" />
                Secure customer portal
              </span>
            </div>
          </div>

          {/* Right visual */}
          <div className="relative mx-auto w-full max-w-xl lg:max-w-none">
            <div className="relative">
              <div className="absolute -inset-4 rounded-[2rem] bg-gradient-to-tr from-gold/20 via-transparent to-white/5 blur-2xl" />
              <div className="relative overflow-hidden rounded-[1.75rem] border border-white/10 bg-navy-light/30 shadow-2xl shadow-black/20">
                <div className="aspect-[4/5] sm:aspect-square lg:aspect-[4/5]">
                  <img
                    src={heroImage}
                    alt="Sureliner Logistics courier handing a branded package to a customer"
                    className="h-full w-full object-cover object-center"
                    loading="eager"
                    fetchPriority="high"
                    decoding="async"
                  />
                </div>
                {/* overlay gradient */}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy/70 via-navy/10 to-transparent" />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-navy/30 to-transparent" />

                {/* Floating card - tracking */}
                <div className="absolute bottom-5 left-5 right-5 rounded-2xl border border-white/15 bg-white/95 p-4 text-ink shadow-xl backdrop-blur-sm sm:left-6 sm:right-auto sm:w-[320px]">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-xs font-semibold tracking-wide text-muted uppercase">Carrier Tracking</p>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      Tracking Issued
                    </span>
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-navy">DHL Express</p>
                      <p className="mt-0.5 text-xs text-muted tracking-wide">1234567890</p>
                    </div>
                    <div className="rounded-lg bg-navy/[0.05] px-2.5 py-1.5 text-[10px] font-bold tracking-[0.12em] text-navy uppercase">DHL</div>
                  </div>
                  <div className="mt-3 flex items-center gap-3">
                    <div className="flex-1">
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                        <div className="h-full w-[68%] rounded-full bg-teal" />
                      </div>
                    </div>
                    <span className="text-xs font-medium text-muted">In transit</span>
                  </div>
                  <p className="mt-3 text-[11px] text-muted">Also track via FedEx, UPS, Aramex & more</p>
                </div>

                {/* Floating card - top right */}
                <div className="absolute top-5 right-5 hidden rounded-xl border border-white/15 bg-navy/80 px-4 py-3 text-white shadow-lg backdrop-blur-md sm:block">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gold/20">
                      <CheckCircle2 className="h-[18px] w-[18px] text-gold" />
                    </div>
                    <div>
                      <p className="text-xs text-white/60">Booking confirmed</p>
                      <p className="text-sm font-semibold">Ready for pickup</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function TrustBar() {
  const items = [
    { icon: ClipboardList, title: 'Simple Booking', desc: 'Book a shipment in a few clear steps.' },
    { icon: LocateFixed, title: 'Track Shipments', desc: 'Follow delivery progress with tracking updates.' },
    { icon: CreditCard, title: 'Payment Visibility', desc: 'View payment status and keep records organised.' },
    { icon: ShieldCheck, title: 'Customer Portal', desc: 'Manage bookings and shipments from one place.' },
  ];

  return (
    <section className="border-b border-line bg-white">
      <div className="container-page py-8 lg:py-10">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item) => (
            <div key={item.title} className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-navy/[0.04] text-navy">
                <item.icon className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-ink">{item.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function AboutPreview() {
  return (
    <section className="section-pad bg-surface">
      <div className="container-page">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          {/* Visual */}
          <div className="relative">
            <div className="relative overflow-hidden rounded-[1.75rem] border border-line bg-white shadow-sm">
              <img
                src="/images/about-logistics.jpg"
                alt="Logistics professionals coordinating shipment packages in a warehouse"
                className="h-[340px] w-full object-cover sm:h-[420px]"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-navy/20 to-transparent" />
            </div>
            {/* Location card */}
            <div className="absolute -bottom-6 -right-2 rounded-2xl border border-line bg-white p-5 shadow-xl sm:-right-6 sm:max-w-[280px]">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gold/10 text-gold-dark">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-ink">Visit us in Abuja</p>
                  <p className="mt-1 text-xs leading-relaxed text-muted">
                    {siteConfig.address.line1}, {siteConfig.address.city}
                  </p>
                  <a
                    href={siteConfig.mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-navy hover:text-gold-dark"
                  >
                    View on Google Maps
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="pt-4 lg:pt-0">
            <p className="label-caps">About Sureliner Logistics</p>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-ink text-balance sm:text-4xl">
              A logistics partner built for everyday deliveries.
            </h2>
            <p className="mt-5 text-base leading-relaxed text-muted">
              Sureliner Logistics is a logistics and shipment services business based in Abuja, FCT.
              We help customers book shipments, make payments, and track deliveries through a simple,
              organised experience — whether you're sending a package across town or to another destination.
            </p>
            <p className="mt-4 text-base leading-relaxed text-muted">
              Our focus is on clarity, convenience, and dependable service. From booking to delivery,
              we keep you informed at every step.
            </p>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {[
                { title: 'Clear process', desc: 'Booking, payment and tracking in one place.' },
                { title: 'Local presence', desc: 'Serving customers from our Abuja location.' },
                { title: 'Customer support', desc: 'Reach us by phone or visit our office.' },
                { title: 'Built for trust', desc: 'Transparent shipment updates and records.' },
              ].map((item) => (
                <div key={item.title} className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
                  <div>
                    <p className="text-sm font-semibold text-ink">{item.title}</p>
                    <p className="mt-1 text-sm text-muted">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8">
              <LinkButton to="/about" variant="secondary" iconRight={<ArrowRight className="h-4 w-4" />}>
                Learn more about us
              </LinkButton>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

const serviceIconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  MapPin,
  Truck,
  PackageCheck: Package,
  Radar: LocateFixed,
  Briefcase: Box,
  Headphones,
};

function ServicesSection() {
  const serviceCatalog = getServicesConfig();
  return (
    <section className="section-pad bg-white">
      <div className="container-page">
        <div className="mx-auto max-w-2xl text-center">
          <p className="label-caps">Our Services</p>
          <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-ink text-balance sm:text-4xl">
            Logistics services built around your needs.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted">
            From local deliveries to shipment tracking, Sureliner gives you the tools and support
            to move packages with confidence.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {serviceCatalog.filter((s) => s.active).map((service) => {
            const Icon = serviceIconMap[service.icon] || Package;
            return (
              <div
                key={service.id}
                className="group rounded-2xl border border-line bg-surface/50 p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-gold/30 hover:bg-white hover:shadow-lg hover:shadow-navy/[0.04]"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-navy text-gold transition-colors group-hover:bg-gold group-hover:text-navy">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-5 text-lg font-bold text-ink">{service.name}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{service.description}</p>
              </div>
            );
          })}
        </div>

        <div className="mt-10 text-center">
          <LinkButton to="/services" variant="outline" iconRight={<ArrowRight className="h-4 w-4" />}>
            View all services
          </LinkButton>
        </div>
      </div>
    </section>
  );
}

function HowItWorks() {
  const steps = [
    {
      number: '01',
      icon: ClipboardList,
      title: 'Book',
      description: 'Enter sender, receiver, and package details to create your shipment booking.',
    },
    {
      number: '02',
      icon: Wallet,
      title: 'Pay',
      description: 'Review your booking summary and complete payment using the available payment options.',
    },
    {
      number: '03',
      icon: LocateFixed,
      title: 'Track',
      description: 'Use your tracking number to follow your shipment status from pickup to delivery.',
    },
    {
      number: '04',
      icon: Package,
      title: 'Receive',
      description: 'Your package is delivered to the selected destination, with status updates along the way.',
    },
  ];

  return (
    <section className="section-pad bg-surface">
      <div className="container-page">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-4">
            <p className="label-caps">How It Works</p>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-ink text-balance sm:text-4xl">
              From booking to delivery, in four simple steps.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-muted">
              We've made the process straightforward so you always know what to do next and where your shipment stands.
            </p>
            <div className="mt-8">
              <LinkButton to="/book" variant="primary" icon={<Package className="h-4 w-4" />}>
                Book a Shipment
              </LinkButton>
            </div>
          </div>

          <div className="lg:col-span-8">
            <div className="grid gap-5 sm:grid-cols-2">
              {steps.map((step) => (
                <div key={step.number} className="relative rounded-2xl border border-line bg-white p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gold/10 text-gold-dark">
                      <step.icon className="h-5 w-5" />
                    </div>
                    <span className="text-3xl font-extrabold tracking-tight text-navy/10">{step.number}</span>
                  </div>
                  <h3 className="mt-5 text-lg font-bold text-ink">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{step.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function TrackingPromo() {
  const [ref, setRef] = useState('');
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ref.trim()) return;
    navigate(`/track?ref=${encodeURIComponent(ref.trim())}`);
  };

  const milestones = [
    { label: 'Booking confirmed', done: true },
    { label: 'Package picked up', done: true },
    { label: 'In transit', done: true, current: true },
    { label: 'Out for delivery', done: false },
    { label: 'Delivered', done: false },
  ];

  return (
    <section className="section-pad overflow-hidden bg-navy text-white">
      <div className="container-page">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <p className="text-xs font-semibold tracking-[0.2em] uppercase text-gold">Shipment Tracking</p>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">
              Know where your shipment stands.
            </h2>
            <p className="mt-5 text-base leading-relaxed text-white/72">
              Enter your tracking number to see the latest status, route details, and delivery progress.
              No guesswork — just clear updates.
            </p>

            <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-3 sm:flex-row sm:gap-0">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-4 h-[18px] w-[18px] -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={ref}
                  onChange={(e) => setRef(e.target.value)}
                  placeholder="Enter your tracking number"
                  className="h-[52px] w-full rounded-xl border border-white/15 bg-white py-3 pr-4 pl-11 text-sm text-ink placeholder:text-slate-400 focus:border-gold focus:ring-2 focus:ring-gold/30 focus:outline-none sm:rounded-r-none"
                />
              </div>
              <button
                type="submit"
                className="inline-flex h-[52px] items-center justify-center gap-2 rounded-xl bg-gold px-7 text-sm font-semibold text-navy transition-colors hover:bg-gold-dark sm:rounded-l-none"
              >
                Track
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            <div className="mt-6 flex flex-wrap gap-4 text-sm text-white/60">
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-gold" />
                Status timeline
              </span>
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-gold" />
                Shipment details
              </span>
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-gold" />
                Delivery updates
              </span>
            </div>
          </div>

          {/* Visual timeline card */}
          <div className="mx-auto w-full max-w-lg">
            <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-6 backdrop-blur-sm sm:p-8">
              <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-5">
                <div>
                  <p className="text-xs text-white/50 uppercase tracking-wider">Tracking number</p>
                  <p className="mt-1 text-lg font-bold text-white">SL-2026-8842AX</p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-gold/15 px-3 py-1.5 text-xs font-semibold text-gold">
                  <span className="h-1.5 w-1.5 rounded-full bg-gold" />
                  In Transit
                </span>
              </div>

              <div className="mt-6 space-y-0">
                {milestones.map((m, i) => (
                  <div key={m.label} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div
                        className={cn(
                          'flex h-7 w-7 items-center justify-center rounded-full border-2 text-[10px] font-bold',
                          m.done && !m.current && 'border-gold bg-gold text-navy',
                          m.current && 'border-gold bg-gold/20 text-gold',
                          !m.done && !m.current && 'border-white/20 bg-transparent text-white/30',
                        )}
                      >
                        {m.done && !m.current ? '✓' : i + 1}
                      </div>
                      {i < milestones.length - 1 && (
                        <div className={cn('h-8 w-px', m.done ? 'bg-gold/50' : 'bg-white/10')} />
                      )}
                    </div>
                    <div className="pb-6">
                      <p className={cn('text-sm font-medium', m.current ? 'text-gold' : m.done ? 'text-white' : 'text-white/40')}>
                        {m.label}
                      </p>
                      {m.current && <p className="mt-0.5 text-xs text-white/50">Current status</p>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function WhyChoose() {
  const reasons = [
    {
      icon: LocateFixed,
      title: 'Transparent tracking',
      description: 'Follow your shipment through clear status updates from booking to delivery.',
    },
    {
      icon: ClipboardList,
      title: 'Simple booking process',
      description: 'A straightforward booking flow that collects the right details without confusion.',
    },
    {
      icon: MapPin,
      title: 'Local and reachable',
      description: 'Based in Abuja, Nigeria, FCT, with a real office you can contact or visit.',
    },
    {
      icon: ShieldCheck,
      title: 'Organised records',
      description: 'Keep your bookings, payments, and shipment details in one customer portal.',
    },
    {
      icon: Clock,
      title: 'Status visibility',
      description: 'See what stage your shipment is in and what has happened so far.',
    },
    {
      icon: Headphones,
      title: 'Support you can reach',
      description: 'Speak with our team by phone when you need help with a shipment or booking.',
    },
  ];

  return (
    <section className="section-pad bg-white">
      <div className="container-page">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-4">
            <p className="label-caps">Why Choose Sureliner</p>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-ink text-balance sm:text-4xl">
              Built for clarity, convenience, and confidence.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-muted">
              We focus on the things that matter most: a clear process, visible shipment updates,
              and a team you can actually reach.
            </p>
            <div className="mt-8 rounded-2xl border border-line bg-surface p-5">
              <p className="text-sm font-semibold text-ink">Need help with a shipment?</p>
              <p className="mt-2 text-sm text-muted">Call us or visit our office in Abuja.</p>
              <a
                href={`tel:${siteConfig.phoneTel}`}
                className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-navy hover:text-gold-dark"
              >
                <Phone className="h-4 w-4 text-gold" />
                {siteConfig.phone}
              </a>
            </div>
          </div>

          <div className="lg:col-span-8">
            <div className="grid gap-5 sm:grid-cols-2">
              {reasons.map((reason) => (
                <div key={reason.title} className="rounded-2xl border border-line p-6 transition-colors hover:border-gold/25 hover:bg-gold-50/30">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy/[0.05] text-navy">
                    <reason.icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-ink">{reason.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{reason.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function FaqSection() {
  return (
    <section className="section-pad bg-surface">
      <div className="container-page">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-4">
            <p className="label-caps">Frequently Asked Questions</p>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-ink text-balance sm:text-4xl">
              Answers to common questions.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-muted">
              Everything you need to know about booking, tracking, and paying for shipments with Sureliner.
            </p>
            <div className="mt-8">
              <LinkButton to="/faq" variant="outline" iconRight={<ArrowRight className="h-4 w-4" />}>
                View all FAQs
              </LinkButton>
            </div>
          </div>
          <div className="lg:col-span-8">
            <FaqAccordion items={faqs.slice(0, 5)} />
          </div>
        </div>
      </div>
    </section>
  );
}

function ContactSection() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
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
    if (!message.trim()) next.message = 'Please enter your message.';
    else if (message.trim().length < 10) next.message = 'Message should be at least 10 characters.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    // Simulate submission (demo mode)
    await new Promise((r) => setTimeout(r, 900));
    // Store locally as demo record
    try {
      const key = 'sureliner_enquiries';
      const existing = JSON.parse(localStorage.getItem(key) || '[]');
      existing.unshift({ name, email, phone, message, createdAt: new Date().toISOString() });
      localStorage.setItem(key, JSON.stringify(existing.slice(0, 50)));
    } catch {
      // ignore
    }
    setSubmitting(false);
    setSubmitted(true);
    setName('');
    setEmail('');
    setPhone('');
    setMessage('');
  };

  return (
    <section className="section-pad bg-white" id="contact">
      <div className="container-page">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <p className="label-caps">Contact Us</p>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-ink text-balance sm:text-4xl">
              Let's get your shipment moving.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-muted">
              Have a question about a booking, delivery, or payment? Reach out to our team and we'll be happy to help.
            </p>

            <div className="mt-8 space-y-5">
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-navy/[0.05] text-navy">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-ink">Office address</p>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{siteConfig.address.full}</p>
                  <a
                    href={siteConfig.mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-navy hover:text-gold-dark"
                  >
                    Open in Google Maps
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-navy/[0.05] text-navy">
                  <Phone className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-ink">Phone</p>
                  <a href={`tel:${siteConfig.phoneTel}`} className="mt-1 block text-sm text-muted hover:text-navy">
                    {siteConfig.phone}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-navy/[0.05] text-navy">
                  <Mail className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-ink">Email</p>
                  <a href={`mailto:${siteConfig.email}`} className="mt-1 block text-sm text-muted hover:text-navy">
                    {siteConfig.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-navy/[0.05] text-navy">
                  <Clock className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-ink">Business hours</p>
                  <div className="mt-1 space-y-1 text-sm text-muted">
                    {siteConfig.businessHours.map((h) => (
                      <p key={h.day}>
                        <span className="text-ink/80">{h.day}:</span> {h.hours}
                      </p>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-line bg-surface/70 p-6 sm:p-8">
              <h3 className="text-lg font-bold text-ink">Send us a message</h3>
              <p className="mt-1 text-sm text-muted">Fill in the form and we'll get back to you.</p>

              {submitted ? (
                <div className="mt-8 rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                    <CheckCircle2 className="h-6 w-6" />
                  </div>
                  <h4 className="mt-4 text-base font-semibold text-ink">Message received</h4>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    Thank you for reaching out. This is a demo confirmation — in production, this form will be connected to Sureliner's messaging channel.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="mt-5 text-sm font-semibold text-navy hover:text-gold-dark"
                  >
                    Send another message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Full name" error={errors.name} required>
                      <input
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className={fieldClass(!!errors.name)}
                        placeholder="Your full name"
                        autoComplete="name"
                      />
                    </Field>
                    <Field label="Email address" error={errors.email} required>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className={fieldClass(!!errors.email)}
                        placeholder="you@example.com"
                        autoComplete="email"
                      />
                    </Field>
                  </div>
                  <Field label="Phone number" error={errors.phone} required>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className={fieldClass(!!errors.phone)}
                      placeholder="0800 000 0000"
                      autoComplete="tel"
                    />
                  </Field>
                  <Field label="Message" error={errors.message} required>
                    <textarea
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className={cn(fieldClass(!!errors.message), 'min-h-[130px] resize-y py-3')}
                      placeholder="How can we help you?"
                    />
                  </Field>
                  <div className="flex items-center justify-between gap-4 pt-2">
                    <p className="text-xs text-muted">By submitting, you agree to be contacted by Sureliner Logistics.</p>
                    <Button type="submit" loading={submitting} className="shrink-0">
                      {submitting ? 'Sending...' : 'Send Message'}
                    </Button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Field({ label, error, required, children }: { label: string; error?: string; required?: boolean; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-ink">
        {label}
        {required && <span className="ml-1 text-red-500">*</span>}
      </span>
      {children}
      {error && <span className="mt-1.5 block text-xs text-red-600">{error}</span>}
    </label>
  );
}

function fieldClass(hasError: boolean) {
  return cn(
    'h-11 w-full rounded-lg border bg-white px-3.5 text-sm text-ink placeholder:text-slate-400 transition-colors',
    'focus:border-gold focus:ring-2 focus:ring-gold/20 focus:outline-none',
    hasError ? 'border-red-300' : 'border-line',
  );
}

function CtaBanner() {
  return (
    <section className="bg-surface pb-16 sm:pb-20">
      <div className="container-page">
        <div className="relative overflow-hidden rounded-[2rem] bg-navy px-8 py-12 text-white sm:px-12 sm:py-14">
          <div className="hero-pattern absolute inset-0" />
          <div className="absolute top-0 right-0 h-64 w-64 translate-x-1/3 -translate-y-1/3 rounded-full bg-gold/15 blur-3xl" />
          <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-[0.2em] uppercase text-gold">Ready to ship?</p>
              <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">
                Move your next shipment with confidence.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-white/72">
                Book a shipment, pay securely, and track every step — all in one place.
              </p>
            </div>
            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <LinkButton to="/book" variant="primary" size="lg" icon={<Package className="h-4 w-4" />}>
                Book Shipment
              </LinkButton>
              <LinkButton to="/contact" variant="outline" size="lg" className="border-white/25 text-white hover:bg-white/10 hover:text-white">
                Talk to Us
              </LinkButton>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
