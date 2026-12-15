import { useParams, Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Phone } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { LinkButton } from '@/components/common/Button';
import { getServicesConfig } from '@/services/configService';
import { siteConfig } from '@/config/site';

const detailsById: Record<string, { intro: string; bullets: string[]; cta: string }> = {
  'international-shipping': {
    intro: 'Sureliner supports international parcel and cargo shipping from Nigeria to supported destinations. We focus on clear booking, confirmed payment processing, and traceable handover to the selected carrier.',
    bullets: ['Booking reference issued at checkout', 'Payment confirmed before processing', 'Carrier tracking number issued after processing', 'Destination/service availability confirmed per shipment'],
    cta: 'Book an international shipment',
  },
  'express-cargo': {
    intro: 'Choose an express or cargo option based on the size, urgency and nature of your shipment. Final service availability and pricing are confirmed by Sureliner for each booking.',
    bullets: ['Options for parcels and heavier cargo', 'Clear handling instructions captured at booking', 'Admin-reviewed processing before dispatch', 'Tracking issued once carrier details are assigned'],
    cta: 'Book express or cargo delivery',
  },
  'import-export': {
    intro: 'Sureliner assists with import and export shipments, supporting customers who need to move goods into or out of Nigeria through a structured process.',
    bullets: ['Import and export booking support', 'Documentation/details captured during booking', 'Carrier selection based on shipment needs', 'Official carrier tracking after issuance'],
    cta: 'Discuss an import/export shipment',
  },
  'secure-handling': {
    intro: 'We handle shipments with care and keep records clear at each stage — from booking and payment confirmation to processing and dispatch.',
    bullets: ['Booking and payment records linked to each shipment', 'Status updates recorded by the Sureliner team', 'Clear separation between payment confirmation and dispatch', 'Support available when you need help'],
    cta: 'Ship with Sureliner',
  },
  'doorstep-delivery': {
    intro: 'Where available, Sureliner offers doorstep delivery options. Delivery coverage depends on the destination, carrier and service selected.',
    bullets: ['Door delivery or pickup-point options captured at booking', 'Receiver contact details recorded for delivery coordination', 'Carrier-dependent final-mile delivery', 'No false delivery guarantees'],
    cta: 'Book a delivery',
  },
  'tracking-support': {
    intro: 'Sureliner provides a tracking portal that links you to official carrier tracking pages. We issue the actual carrier tracking number after payment confirmation and processing.',
    bullets: ['Carrier dropdown + tracking number portal', 'Official carrier tracking links (no fake tracking pages)', 'Internal shipment milestones for logged-in customers', 'Support if tracking has not been issued yet'],
    cta: 'Track a shipment',
  },
};

export function ServiceDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const services = getServicesConfig();
  const service = services.find((s) => s.id === slug);

  if (!service) {
    return (
      <div className="page-enter">
        <PageHeader
          eyebrow="Services"
          title="Service not found"
          description="The service you requested could not be found."
          breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Services', href: '/services' }, { label: 'Not found' }]}
        />
        <section className="section-pad bg-white">
          <div className="container-page">
            <LinkButton to="/services" variant="outline">Back to Services</LinkButton>
          </div>
        </section>
      </div>
    );
  }

  const detail = detailsById[service.id] || {
    intro: service.description,
    bullets: ['Clear booking process', 'Payment confirmation before processing', 'Tracking issued after processing', 'Support from the Sureliner team'],
    cta: 'Book this service',
  };

  return (
    <div className="page-enter">
      <PageHeader
        eyebrow="Service"
        title={service.name}
        description={service.description}
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Services', href: '/services' }, { label: service.name }]}
      />
      <section className="section-pad bg-white">
        <div className="container-page">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="text-base leading-relaxed text-muted">{detail.intro}</p>
              <div className="mt-8 space-y-4">
                {detail.bullets.map((b) => (
                  <div key={b} className="flex gap-3">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-teal" />
                    <p className="text-sm text-ink">{b}</p>
                  </div>
                ))}
              </div>
              <div className="mt-8 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                Pricing and availability are confirmed per shipment. Sureliner does not publish blanket delivery guarantees for every destination.
              </div>
            </div>
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-line bg-surface p-6">
                <h2 className="text-base font-bold text-ink">Get started</h2>
                <p className="mt-2 text-sm text-muted">Book online or speak with our team for guidance.</p>
                <div className="mt-5 flex flex-col gap-3">
                  <LinkButton to="/book" variant="primary" iconRight={<ArrowRight className="h-4 w-4" />}>{detail.cta}</LinkButton>
                  <LinkButton to="/contact" variant="outline">Contact Sureliner</LinkButton>
                  <a href={`tel:${siteConfig.phoneTel}`} className="inline-flex items-center gap-2 text-sm font-medium text-muted hover:text-ink">
                    <Phone className="h-4 w-4 text-teal" /> {siteConfig.phone}
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
