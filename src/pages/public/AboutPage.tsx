import { Link } from 'react-router-dom';
import { MapPin, Phone, ArrowRight, CheckCircle2, Target, Eye, HeartHandshake } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { LinkButton } from '@/components/common/Button';
import { siteConfig } from '@/config/site';

export function AboutPage() {
  return (
    <div className="page-enter">
      <PageHeader
        eyebrow="About Us"
        title="Logistics with a personal touch."
        description="Sureliner Logistics is a shipment and logistics service based in Abuja, FCT — built to make sending and receiving packages simpler."
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'About Us' }]}
      />

      {/* Story */}
      <section className="section-pad bg-white">
        <div className="container-page">
          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
            <div>
              <p className="label-caps">Who We Are</p>
              <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
                Your local logistics partner in Abuja.
              </h2>
              <p className="mt-5 text-base leading-relaxed text-muted">
                Sureliner Logistics provides shipment and logistics services for individuals and businesses.
                From our office at Mercy of God Business Complex in Abuja, we help customers book shipments,
                arrange payments, and track packages with clarity and care.
              </p>
              <p className="mt-4 text-base leading-relaxed text-muted">
                We believe logistics should feel straightforward. That's why we're building a better experience —
                one where you can book, pay, and track your shipment without unnecessary stress.
              </p>
              <p className="mt-4 text-base leading-relaxed text-muted">
                Whether you're sending documents, personal items, or business packages, our team is here to help
                you move it with confidence.
              </p>

              <div className="mt-8 space-y-3">
                {[
                  'Conveniently located in Abuja, FCT',
                  'Clear booking and tracking process',
                  'Support available by phone and in person',
                  'Customer portal for managing shipments',
                ].map((item) => (
                  <div key={item} className="flex items-start gap-3">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
                    <p className="text-sm text-muted">{item}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative">
              <div className="overflow-hidden rounded-[1.75rem] border border-line">
                <img
                  src="/images/services-logistics.jpg"
                  alt="Logistics team loading shipment boxes for delivery"
                  className="h-[420px] w-full object-cover"
                  loading="lazy"
                />
              </div>
              <div className="absolute -bottom-6 left-6 right-6 rounded-2xl border border-line bg-white p-5 shadow-xl sm:left-auto sm:right-[-1.5rem] sm:w-[300px]">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gold/10 text-gold-dark">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-ink">Our Office</p>
                    <p className="mt-1 text-xs leading-relaxed text-muted">{siteConfig.address.full}</p>
                    <a
                      href={siteConfig.mapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-navy hover:text-gold-dark"
                    >
                      View on Google Maps <ArrowRight className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="section-pad bg-surface">
        <div className="container-page">
          <div className="mx-auto max-w-2xl text-center">
            <p className="label-caps">What We Stand For</p>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
              The values that guide our work.
            </h2>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {[
              {
                icon: Target,
                title: 'Clarity',
                description: 'We make the shipping process easy to understand — from booking and pricing to tracking and delivery updates.',
              },
              {
                icon: HeartHandshake,
                title: 'Reliability',
                description: 'We handle every shipment with care and keep our customers informed at each stage of the journey.',
              },
              {
                icon: Eye,
                title: 'Transparency',
                description: 'No confusing processes. You get clear information about your shipment status, payments, and next steps.',
              },
            ].map((value) => (
              <div key={value.title} className="rounded-2xl border border-line bg-white p-7">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-navy text-gold">
                  <value.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-5 text-xl font-bold text-ink">{value.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted">{value.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Location / Contact CTA */}
      <section className="section-pad bg-white">
        <div className="container-page">
          <div className="grid gap-8 rounded-[2rem] border border-line bg-surface p-8 lg:grid-cols-2 lg:items-center lg:p-12">
            <div>
              <p className="label-caps">Visit Us</p>
              <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
                We're here in Abuja.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-muted">
                Stop by our office or give us a call. We're happy to help with your shipment needs.
              </p>
              <div className="mt-6 space-y-3 text-sm text-muted">
                <p className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                  <span>{siteConfig.address.full}</span>
                </p>
                <p className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                  <a href={`tel:${siteConfig.phoneTel}`} className="hover:text-navy">{siteConfig.phone}</a>
                </p>
              </div>
              <div className="mt-8 flex flex-wrap gap-3">
                <LinkButton to="/contact" variant="primary" iconRight={<ArrowRight className="h-4 w-4" />}>
                  Contact Us
                </LinkButton>
                <a
                  href={siteConfig.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg border border-navy/20 px-5 py-3 text-sm font-semibold text-navy hover:bg-navy/5"
                >
                  Open Google Maps
                </a>
              </div>
            </div>
            <div className="overflow-hidden rounded-2xl border border-line bg-white">
              <iframe
                title="Sureliner Logistics location on Google Maps"
                src={siteConfig.mapEmbedUrl}
                className="h-[320px] w-full lg:h-[380px]"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
