import { PageHeader } from '@/components/common/PageHeader';
import { BookingFlow } from '@/components/shipment/BookingFlow';

export function BookingPage() {
  return (
    <div className="page-enter">
      <PageHeader
        eyebrow="Book a Shipment"
        title="Create your shipment booking."
        description="Fill in the details below to book a shipment. You'll receive a tracking number and booking reference when you're done."
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Book Shipment' }]}
      />
      <section className="section-pad bg-surface">
        <div className="container-page">
          <BookingFlow mode="public" />
        </div>
      </section>
    </div>
  );
}
