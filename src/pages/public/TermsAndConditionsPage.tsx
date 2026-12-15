import { PageHeader } from '@/components/common/PageHeader';
import { Link } from 'react-router-dom';
import { siteConfig } from '@/config/site';

const sections = [
  {
    title: '1. About these terms',
    body: [
      `These Terms and Conditions ("Terms") govern your use of the Sureliner Logistics website and services, including shipment booking, payment, tracking and related communications. By using our website or placing a booking, you agree to these Terms.`,
      `Sureliner Logistics is a shipping and mailing service located at ${siteConfig.address.full}.`,
    ],
  },
  {
    title: '2. Bookings and information accuracy',
    body: [
      'You are responsible for providing accurate sender, receiver, package and contact information. Incorrect or incomplete information may cause delays, additional charges, failed delivery or return of a shipment.',
      'A booking reference is issued when a booking is created. The booking reference is an internal Sureliner reference and is not a carrier tracking number.',
    ],
  },
  {
    title: '3. Pricing and payment',
    body: [
      'Shipping prices may depend on destination, package weight/dimensions, service type, carrier, handling requirements and other applicable charges. Where pricing is not automatically confirmed, Sureliner will confirm the amount before final payment is required.',
      'Online payments are processed through Paystack where enabled. A payment is considered confirmed only after secure server-side verification. A payment callback or redirect alone is not final proof of payment.',
      'Successful payment confirms the transaction; it does not by itself mean the shipment has been dispatched.',
    ],
  },
  {
    title: '4. Tracking numbers and shipment processing',
    body: [
      'Carrier tracking numbers are issued after payment has been confirmed and the shipment has been processed. Sureliner does not issue fake or placeholder carrier tracking numbers.',
      'Once issued, tracking details will be shared with the customer through the registered contact details provided during booking (including email, where available).',
      'Tracking updates are provided by the selected carrier. Sureliner does not control carrier scan timing, customs delays, or third-party carrier system availability.',
    ],
  },
  {
    title: '5. Prohibited and restricted items',
    body: [
      'You must not ship illegal, prohibited, dangerous, undeclared or restricted items. You are responsible for complying with applicable export/import laws, customs requirements and carrier restrictions.',
      'Sureliner may refuse, hold or return shipments that are unsafe, improperly declared, prohibited, or missing required documentation.',
    ],
  },
  {
    title: '6. Delivery, delays and liability',
    body: [
      'Delivery times are estimates only and may be affected by carrier operations, customs, weather, destination conditions, incorrect addresses, or events outside Sureliner’s control.',
      'Sureliner will take reasonable care in handling shipments. To the maximum extent permitted by law, Sureliner is not liable for indirect or consequential losses, delays caused by third parties/carriers/customs, or losses arising from incorrect information supplied by the customer.',
      'Any insurance, declared value or special handling arrangement must be agreed in writing where applicable.',
    ],
  },
  {
    title: '7. Cancellations and refunds',
    body: [
      'Cancellation and refund eligibility depends on the shipment stage and costs already incurred. If you need to cancel or request a refund, contact Sureliner with your booking reference and payment details.',
      'Where a refund is approved, it will be processed according to the original payment method and applicable payment provider timelines.',
    ],
  },
  {
    title: '8. Privacy',
    body: [
      'We collect and use personal information as described in our Privacy Policy. By using our services, you acknowledge that your information may be processed for booking, payment, communication and shipment administration.',
    ],
  },
  {
    title: '9. Changes to these terms',
    body: [
      'We may update these Terms from time to time. The version published on this page applies from the date it is posted unless otherwise stated.',
    ],
  },
  {
    title: '10. Contact',
    body: [
      `For questions about these Terms, contact Sureliner Logistics at ${siteConfig.phone} or ${siteConfig.email}.`,
    ],
  },
];

export function TermsAndConditionsPage() {
  return (
    <div className="page-enter">
      <PageHeader
        eyebrow="Legal"
        title="Terms & Conditions"
        description="The terms governing the use of Sureliner Logistics' website and shipping services."
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Terms & Conditions' }]}
      />
      <section className="section-pad bg-white">
        <div className="container-page">
          <div className="mx-auto max-w-3xl">
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">
              <p><span className="font-semibold">Important:</span> These terms are provided as a practical baseline for the Sureliner website and should be reviewed by a qualified legal professional for your specific operations and applicable Nigerian/international regulations.</p>
            </div>

            <div className="mt-10 space-y-10">
              {sections.map((section) => (
                <div key={section.title}>
                  <h2 className="text-lg font-bold text-ink">{section.title}</h2>
                  <div className="mt-3 space-y-3">
                    {section.body.map((p, i) => (
                      <p key={i} className="text-sm leading-relaxed text-muted">{p}</p>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-10 rounded-2xl border border-line bg-slate-50 p-5 text-sm text-muted">
              <p>See also our <Link to="/privacy" className="font-medium text-teal hover:text-teal-dark underline underline-offset-2">Privacy Policy</Link>.</p>
              <p className="mt-2">Last updated: 2026-12-13.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
