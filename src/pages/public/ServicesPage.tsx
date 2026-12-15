import { MapPin, Truck, Package, LocateFixed, Box, Headphones, ArrowRight, CheckCircle2 } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { LinkButton } from '@/components/common/Button';
import { getServicesConfig } from '@/services/configService';

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  MapPin,
  Truck,
  PackageCheck: Package,
  Radar: LocateFixed,
  Briefcase: Box,
  Headphones,
};

export function ServicesPage() {
  const serviceCatalog = getServicesConfig();
  return (
    <div className="page-enter">
      <PageHeader
        eyebrow="Our Services"
        title="Logistics services that work for you."
        description="From booking and pickup to tracking and delivery, Sureliner Logistics offers practical services designed to make shipping easier."
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Services' }]}
      />

      <section className="section-pad bg-white">
        <div className="container-page">
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {serviceCatalog.filter((s) => s.active).map((service) => {
              const Icon = iconMap[service.icon] || Package;
              return (
                <div key={service.id} className="group rounded-2xl border border-line bg-surface/40 p-7 transition-all hover:border-gold/30 hover:bg-white hover:shadow-lg hover:shadow-navy/[0.04]">
                  <div className="flex h-13 w-13 h-[52px] w-[52px] items-center justify-center rounded-2xl bg-navy text-gold transition-colors group-hover:bg-gold group-hover:text-navy">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h2 className="mt-6 text-xl font-bold text-ink">{service.name}</h2>
                  <p className="mt-3 text-sm leading-relaxed text-muted">{service.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How we help */}
      <section className="section-pad bg-surface">
        <div className="container-page">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <p className="label-caps">How We Help</p>
              <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
                More than just delivery.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-muted">
                We combine practical logistics services with a digital experience that keeps you in control.
                Book online, pay, and track your shipment — or speak with our team directly.
              </p>
              <ul className="mt-8 space-y-4">
                {[
                  'Book shipments online in a few simple steps',
                  'Get a tracking number for every booking',
                  'View payment status and invoice details',
                  'Manage all your shipments from your dashboard',
                  'Reach our team by phone for assistance',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
                    <span className="text-sm text-muted">{item}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-8 flex flex-wrap gap-3">
                <LinkButton to="/book" variant="primary" icon={<Package className="h-4 w-4" />}>
                  Book a Shipment
                </LinkButton>
                <LinkButton to="/contact" variant="outline" iconRight={<ArrowRight className="h-4 w-4" />}>
                  Contact Us
                </LinkButton>
              </div>
            </div>
            <div className="overflow-hidden rounded-[1.75rem] border border-line bg-white">
              <img
                src="/images/hero-logistics.jpg"
                alt="Stacked shipping containers at an international logistics terminal"
                className="h-[420px] w-full object-cover"
                loading="lazy"
              />
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-white pb-16 sm:pb-20">
        <div className="container-page">
          <div className="rounded-[2rem] bg-navy px-8 py-12 text-white sm:px-12">
            <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
              <div>
                <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Need to send a package?</h2>
                <p className="mt-3 text-white/72">Create a booking in minutes and get a tracking number instantly.</p>
              </div>
              <LinkButton to="/book" variant="primary" size="lg" icon={<Package className="h-4 w-4" />}>
                Book Shipment
              </LinkButton>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
