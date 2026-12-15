import { PackageCheck, CreditCard, ClipboardCheck, Truck, Mail, MapPinned, ArrowRight } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { LinkButton } from '@/components/common/Button';

const steps = [
  {
    icon: PackageCheck,
    title: '1. Book your shipment',
    description: 'Complete the online booking form with sender, receiver and package details. You will receive an internal booking reference immediately.',
  },
  {
    icon: ClipboardCheck,
    title: '2. Review & accept terms',
    description: 'Review your booking summary and accept the Terms & Conditions and Privacy Policy before proceeding to payment.',
  },
  {
    icon: CreditCard,
    title: '3. Pay securely',
    description: 'Pay online through Paystack (when enabled) or follow the confirmed payment instructions. Payment is confirmed only after secure server-side verification.',
  },
  {
    icon: Truck,
    title: '4. Processing & dispatch',
    description: 'After payment is confirmed, Sureliner processes your shipment and prepares it for carrier handover/dispatch.',
  },
  {
    icon: Mail,
    title: '5. Tracking number issued',
    description: 'Once processed, the actual carrier tracking number is assigned and sent to your registered email address.',
  },
  {
    icon: MapPinned,
    title: '6. Track with the carrier',
    description: 'Use the Sureliner tracking portal to open the official carrier tracking page and follow live carrier scan updates.',
  },
];

const notes = [
  'Successful payment confirms your transaction; it does not mean the parcel has been dispatched.',
  'Carrier tracking numbers are issued only after payment confirmation and shipment processing.',
  'Tracking updates depend on the selected carrier scanning and updating the shipment.',
  'If you do not receive your tracking number, contact Sureliner with your booking reference and payment confirmation.',
];

export function HowItWorksPage() {
  return (
    <div className="page-enter">
      <PageHeader
        eyebrow="How It Works"
        title="A clear process, from booking to tracking."
        description="Sureliner keeps the shipment journey transparent: book, pay, process, issue tracking, then track on the carrier's official system."
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'How It Works' }]}
      />

      <section className="section-pad bg-white">
        <div className="container-page">
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {steps.map((step) => {
              const Icon = step.icon;
              return (
                <div key={step.title} className="rounded-2xl border border-line bg-surface p-6">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal/10 text-teal">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h2 className="mt-5 text-lg font-bold text-ink">{step.title}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{step.description}</p>
                </div>
              );
            })}
          </div>

          <div className="mt-12 rounded-2xl border border-line bg-navy p-8 text-white lg:p-10">
            <p className="text-xs font-semibold tracking-[0.18em] uppercase text-teal-light">Important notes</p>
            <h2 className="mt-3 text-2xl font-extrabold tracking-tight">What to expect</h2>
            <ul className="mt-6 grid gap-4 md:grid-cols-2">
              {notes.map((note) => (
                <li key={note} className="flex gap-3 text-sm leading-relaxed text-white/78">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-light" />
                  <span>{note}</span>
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <LinkButton to="/book" variant="primary" iconRight={<ArrowRight className="h-4 w-4" />}>Book a Shipment</LinkButton>
              <LinkButton to="/track-shipment" variant="outline" className="border-white/25 text-white hover:bg-white/10 hover:text-white">Track a Shipment</LinkButton>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
