import { PageHeader } from '@/components/common/PageHeader';
import { siteConfig } from '@/config/site';

export function PrivacyPolicyPage() {
  return (
    <div className="page-enter">
      <PageHeader
        eyebrow="Legal"
        title="Privacy Policy"
        description="How Sureliner Logistics collects, uses, and protects your information."
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Privacy Policy' }]}
        align="left"
      />
      <section className="section-pad bg-white">
        <div className="container-page">
          <div className="mx-auto max-w-3xl">
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
              <strong>Note:</strong> This is a general privacy policy template for Sureliner Logistics. It should be reviewed and customised by a qualified legal professional before being relied on as your official policy.
            </div>

            <div className="prose-custom mt-8 space-y-8 text-sm leading-relaxed text-muted">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Last updated: 13 December 2026</p>
              </div>

              <Section title="1. Introduction">
                <p>
                  {siteConfig.name} ("we", "our", or "us") respects your privacy. This Privacy Policy explains how we collect,
                  use, and protect personal information when you use our website, book shipments, make payments, or contact us.
                </p>
                <p className="mt-3">
                  Our office is located at {siteConfig.address.full}. You can reach us at {siteConfig.phone} or {siteConfig.email}.
                </p>
              </Section>

              <Section title="2. Information We Collect">
                <p>We may collect the following types of information:</p>
                <ul className="mt-3 list-disc space-y-2 pl-5">
                  <li><strong className="text-ink">Contact information:</strong> name, phone number, email address, and physical address.</li>
                  <li><strong className="text-ink">Shipment information:</strong> sender and receiver details, package descriptions, pickup and delivery addresses, and tracking details.</li>
                  <li><strong className="text-ink">Payment information:</strong> payment references, transaction status, and payment method details. We do not store full card numbers on this website.</li>
                  <li><strong className="text-ink">Account information:</strong> login credentials and profile details when you create an account.</li>
                  <li><strong className="text-ink">Communications:</strong> messages you send through our contact forms or support channels.</li>
                  <li><strong className="text-ink">Usage data:</strong> basic technical information such as browser type, device, and pages visited, where analytics are enabled.</li>
                </ul>
              </Section>

              <Section title="3. How We Use Your Information">
                <p>We use your information to:</p>
                <ul className="mt-3 list-disc space-y-2 pl-5">
                  <li>Process and manage shipment bookings.</li>
                  <li>Provide tracking updates and delivery information.</li>
                  <li>Process payments and issue invoices or receipts.</li>
                  <li>Respond to enquiries and provide customer support.</li>
                  <li>Create and manage your customer account.</li>
                  <li>Improve our services and website experience.</li>
                  <li>Comply with legal obligations where applicable.</li>
                </ul>
              </Section>

              <Section title="4. How We Share Information">
                <p>
                  We do not sell your personal information. We may share information only when necessary, such as with:
                </p>
                <ul className="mt-3 list-disc space-y-2 pl-5">
                  <li>Service providers who help us operate our website, payments, or communications.</li>
                  <li>Delivery or logistics partners involved in fulfilling your shipment, where applicable.</li>
                  <li>Authorities when required by law or to protect our legal rights.</li>
                </ul>
              </Section>

              <Section title="5. Data Security">
                <p>
                  We take reasonable steps to protect your information from unauthorised access, loss, or misuse.
                  However, no method of transmission or storage is completely secure, and we cannot guarantee absolute security.
                </p>
              </Section>

              <Section title="6. Data Retention">
                <p>
                  We keep personal information only for as long as necessary to provide our services, maintain records,
                  resolve disputes, and meet legal or business requirements.
                </p>
              </Section>

              <Section title="7. Your Rights">
                <p>
                  Depending on applicable law, you may have the right to request access to, correction of, or deletion of your personal information.
                  To make a request, please contact us using the details below.
                </p>
              </Section>

              <Section title="8. Cookies">
                <p>
                  Our website may use cookies or similar technologies to improve functionality and user experience.
                  You can control cookie settings through your browser.
                </p>
              </Section>

              <Section title="9. Changes to This Policy">
                <p>
                  We may update this Privacy Policy from time to time. Any changes will be posted on this page with an updated date.
                </p>
              </Section>

              <Section title="10. Contact Us">
                <p>If you have questions about this Privacy Policy, contact us at:</p>
                <div className="mt-3 rounded-xl border border-line bg-surface p-4 text-ink">
                  <p className="font-semibold">{siteConfig.name}</p>
                  <p className="mt-1">{siteConfig.address.full}</p>
                  <p className="mt-1">Phone: {siteConfig.phone}</p>
                  <p className="mt-1">Email: {siteConfig.email}</p>
                </div>
              </Section>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="text-lg font-bold text-ink">{title}</h2>
      <div className="mt-3">{children}</div>
    </div>
  );
}
