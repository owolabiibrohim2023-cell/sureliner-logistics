import { ArrowRight, Globe, Ship, Plane, FileCheck2, ShieldCheck } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { LinkButton } from '@/components/common/Button';
import { siteConfig } from '@/config/site';

const offerings = [
  {
    icon: Plane,
    title: 'Export shipping (from Nigeria)',
    description: 'Send parcels and cargo from Nigeria to supported international destinations. We guide you through booking, payment confirmation, processing and carrier tracking issuance.',
  },
  {
    icon: Ship,
    title: 'Import shipping (to Nigeria)',
    description: 'Receive inbound international shipments into Nigeria. Contact us with your shipment details so we can confirm availability, handling and the right shipping option.',
  },
  {
    icon: FileCheck2,
    title: 'Documentation guidance',
    description: 'We help you understand the shipment details needed for booking and handover. Customers are responsible for providing accurate declarations and required documents.',
  },
  {
    icon: ShieldCheck,
    title: 'Secure handling & visibility',
    description: 'Every shipment gets an internal booking reference and, after confirmed payment and processing, an actual carrier tracking number for official carrier tracking.',
  },
];

export function ImportExportPage() {
  return (
    <div className="page-enter">
      <PageHeader
        eyebrow="Import & Export"
        title="International import and export shipping."
        description="Sureliner supports import and export shipments with a clear booking, payment and tracking process. Destination availability and pricing are confirmed per shipment."
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Import & Export' }]}
      />

      <section className="section-pad bg-white">
        <div className="container-page">
          <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
            <div className="overflow-hidden rounded-[1.75rem] border border-line">
              <img
                src="/images/hero-port.jpg"
                alt="Aerial view of container shipping port representing international import and export logistics"
                className="h-[340px] w-full object-cover sm:h-[420px]"
                loading="lazy"
              />
            </div>
            <div>
              <p className="label-caps">Global shipping, handled with care</p>
              <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">Import and export support you can trust.</h2>
              <p className="mt-4 text-base leading-relaxed text-muted">
                Whether you are shipping out of Nigeria or receiving goods into Nigeria, Sureliner Logistics provides a structured process for international shipping. We do not publish fixed delivery promises for every destination — availability, transit time and pricing depend on the destination, package, carrier and service option.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <LinkButton to="/book" variant="primary" icon={<ArrowRight className="h-4 w-4" />}>Book a Shipment</LinkButton>
                <LinkButton to="/contact" variant="outline">Talk to Us</LinkButton>
              </div>
            </div>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-2">
            {offerings.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="rounded-2xl border border-line bg-surface p-7">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal/10 text-teal">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h2 className="mt-5 text-lg font-bold text-ink">{item.title}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{item.description}</p>
                </div>
              );
            })}
          </div>

          <div className="mt-12 rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
            <p className="font-semibold">Important</p>
            <p className="mt-2 text-amber-800">Customs rules, duties, restricted items and destination-specific requirements may apply. Sureliner will confirm service availability and requirements for your shipment. Please do not ship prohibited or undeclared items.</p>
          </div>

          <div className="mt-10 flex flex-col gap-4 rounded-2xl bg-navy p-8 text-white sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-bold">Ready to ship internationally?</h2>
              <p className="mt-1 text-sm text-white/72">Book online or contact our team for import/export guidance.</p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <LinkButton to="/book" variant="primary" iconRight={<ArrowRight className="h-4 w-4" />}>Book Shipment</LinkButton>
              <a href={`tel:${siteConfig.phoneTel}`} className="inline-flex items-center justify-center rounded-lg border border-white/25 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10">Call {siteConfig.phone}</a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
