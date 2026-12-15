import { BookingFlow } from '@/components/shipment/BookingFlow';

export function CustomerBookShipment() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold tracking-[0.18em] uppercase text-gold">Book Shipment</p>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">Create a new shipment</h1>
        <p className="mt-1 text-sm text-muted">Fill in the details below to book a shipment and get a tracking number.</p>
      </div>
      <BookingFlow mode="dashboard" />
    </div>
  );
}
