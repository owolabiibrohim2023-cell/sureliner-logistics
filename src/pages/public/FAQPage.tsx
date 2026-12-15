import { PageHeader } from '@/components/common/PageHeader';
import { FaqAccordion } from '@/components/common/FaqAccordion';
import { LinkButton } from '@/components/common/Button';
import { faqs } from '@/config/faq';
import { ArrowRight, Phone } from 'lucide-react';
import { siteConfig } from '@/config/site';

export function FAQPage() {
  return (
    <div className="page-enter">
      <PageHeader
        eyebrow="FAQ"
        title="Frequently asked questions."
        description="Find answers to common questions about booking, tracking, payments, and our services."
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'FAQ' }]}
      />

      <section className="section-pad bg-white">
        <div className="container-page">
          <div className="mx-auto max-w-3xl">
            <FaqAccordion items={faqs} defaultOpen={0} />
          </div>

          <div className="mx-auto mt-12 max-w-3xl rounded-2xl border border-line bg-surface p-6 sm:p-8">
            <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-lg font-bold text-ink">Still have a question?</h2>
                <p className="mt-2 text-sm text-muted">Our team is happy to help. Reach out by phone or send us a message.</p>
              </div>
              <div className="flex flex-wrap gap-3">
                <a
                  href={`tel:${siteConfig.phoneTel}`}
                  className="inline-flex items-center gap-2 rounded-lg border border-line bg-white px-4 py-2.5 text-sm font-semibold text-navy hover:bg-slate-50"
                >
                  <Phone className="h-4 w-4 text-gold" />
                  Call Us
                </a>
                <LinkButton to="/contact" variant="primary" iconRight={<ArrowRight className="h-4 w-4" />}>
                  Contact Page
                </LinkButton>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
