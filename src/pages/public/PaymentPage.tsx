import { useEffect, useMemo, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Search,
  ArrowRight,
  CreditCard,
  Landmark,
  Hash,
  CheckCircle2,
  AlertCircle,
  Receipt,
  ShieldCheck,
  Info,
  Clock,
} from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/common/Button';
import { PaymentStatusBadge } from '@/components/common/Badge';
import { useAuth } from '@/context/AuthContext';
import {
  lookupPayment,
  simulatePayment,
  getPayments,
  isPaystackConfigured,
  payWithPaystack,
  recordPaystackPayment,
  toPaystackChannels,
  allPaystackChannels,
} from '@/services/paymentService';
import type { Invoice, PaymentRecord, PaymentMethod } from '@/types';
import { formatCurrency, formatDate, formatDateTime, formatShortDate, generateId } from '@/utils/format';
import { cn } from '@/utils/cn';
import { getPricingSettings } from '@/services/configService';

type LookupState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'not_found' }
  | { status: 'found'; invoice?: Invoice; payment?: PaymentRecord; bookingReference: string };

export function PaymentPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialRef = searchParams.get('ref') || '';
  const [query, setQuery] = useState(initialRef);
  const [lookup, setLookup] = useState<LookupState>({ status: 'idle' });
  const [method, setMethod] = useState<PaymentMethod>('card');
  const [paying, setPaying] = useState(false);
  const [payResult, setPayResult] = useState<{ success: boolean; reference: string; message: string } | null>(null);
  const [payError, setPayError] = useState('');
  const { user, isAuthenticated } = useAuth();
  const paystackEnabled = isPaystackConfigured();
  const configuredPricing = getPricingSettings();

  const runLookup = async (ref: string) => {
    const value = ref.trim();
    if (!value) {
      setLookup({ status: 'not_found' });
      return;
    }
    setLookup({ status: 'loading' });
    setPayResult(null);
    setPayError('');
    await new Promise((r) => setTimeout(r, 450));
    const res = lookupPayment(value);
    if (res.type === 'not_found') {
      setLookup({ status: 'not_found' });
    } else if (res.type === 'invoice') {
      setLookup({ status: 'found', invoice: res.invoice, payment: res.payment, bookingReference: res.invoice.bookingReference });
    } else {
      setLookup({ status: 'found', invoice: res.invoice, payment: res.payment, bookingReference: res.bookingReference });
    }
  };

  useEffect(() => {
    const ref = searchParams.get('ref');
    if (ref) {
      setQuery(ref);
      runLookup(ref);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const value = query.trim();
    setSearchParams(value ? { ref: value } : {});
    runLookup(value);
  };

  const handlePay = async () => {
    if (lookup.status !== 'found') return;
    setPayError('');
    setPayResult(null);

    const amount = lookup.invoice?.amount || lookup.payment?.amount || 0;
    const email = user?.email || '';

    // CASH / OFFICE (manual) - not processed by Paystack
    if (method === 'cash') {
      if (paystackEnabled) {
        setPayError('Cash/office payments are recorded manually. Please visit the Sureliner office or contact the team to confirm a cash payment.');
        return;
      }
      // demo mode: allow simulation
      setPaying(true);
      try {
        const result = await simulatePayment({
          bookingReference: lookup.bookingReference,
          invoiceReference: lookup.invoice?.invoiceReference || lookup.payment?.invoiceReference || `INV-PENDING-${lookup.bookingReference}`,
          amount,
          currency: configuredPricing.currency || 'NGN',
          method,
          customerId: user?.uid || lookup.payment?.customerId || 'guest',
          customerName: user?.fullName || lookup.payment?.customerName || lookup.invoice?.customerName || 'Guest Customer',
        });
        setPayResult({ success: result.success, reference: result.reference, message: result.message });
        await runLookup(lookup.bookingReference);
        setPayResult({ success: result.success, reference: result.reference, message: result.message });
      } catch (err: any) {
        setPayError(err?.message || 'Payment could not be completed. Please try again.');
      } finally {
        setPaying(false);
      }
      return;
    }

    // PAYSTACK (real) flow
    if (paystackEnabled) {
      if (!amount || amount <= 0) {
        setPayError('A confirmed payment amount is required before Paystack checkout can start. Please contact Sureliner Logistics to confirm the amount for this shipment.');
        return;
      }
      const resolvedEmail = email || promptForEmail();
      if (!resolvedEmail) {
        setPayError('A valid email address is required to continue with Paystack checkout.');
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(resolvedEmail)) {
        setPayError('Please provide a valid email address for payment receipt.');
        return;
      }

      setPaying(true);
      try {
        const reference = `SLPAY-${Date.now().toString(36).toUpperCase()}-${generateId('PS').slice(-6)}`;
        const channels = toPaystackChannels(method);
        const result = await payWithPaystack({
          email: resolvedEmail,
          amountNaira: amount,
          reference,
          customerName: user?.fullName || lookup.payment?.customerName || lookup.invoice?.customerName || 'Sureliner Customer',
          phone: user?.phone,
          bookingReference: lookup.bookingReference,
          invoiceReference: lookup.invoice?.invoiceReference || lookup.payment?.invoiceReference || `INV-PENDING-${lookup.bookingReference}`,
          channels: channels.length > 0 ? channels : allPaystackChannels(),
        });

        recordPaystackPayment({
          bookingReference: lookup.bookingReference,
          invoiceReference: lookup.invoice?.invoiceReference || lookup.payment?.invoiceReference || `INV-PENDING-${lookup.bookingReference}`,
          amount,
          currency: configuredPricing.currency || 'NGN',
          method,
          customerId: user?.uid || lookup.payment?.customerId || 'guest',
          customerName: user?.fullName || lookup.payment?.customerName || lookup.invoice?.customerName || 'Guest Customer',
          paystackReference: result.reference,
          gatewayResponse: result.message,
        });

        setPayResult({
          success: true,
          reference: result.reference,
          message: `Paystack callback received (Ref: ${result.reference}). Your payment is pending server-side verification. Do not treat this as final until verified by the Sureliner system (webhook/verify).`,
        });
        await runLookup(lookup.bookingReference);
        setPayResult({
          success: true,
          reference: result.reference,
          message: `Paystack callback received (Ref: ${result.reference}). Your payment is pending server-side verification. Do not treat this as final until verified by the Sureliner system (webhook/verify).`,
        });
      } catch (err: any) {
        const msg = err?.message || 'Payment could not be completed.';
        // User closing Paystack is not an error to scare them with
        if (msg.toLowerCase().includes('closed')) {
          setPayError('Paystack checkout was closed before the payment was completed.');
        } else {
          setPayError(msg);
        }
      } finally {
        setPaying(false);
      }
      return;
    }

    // DEMO fallback (no Paystack key configured)
    setPaying(true);
    try {
      const result = await simulatePayment({
        bookingReference: lookup.bookingReference,
        invoiceReference: lookup.invoice?.invoiceReference || lookup.payment?.invoiceReference || `INV-PENDING-${lookup.bookingReference}`,
        amount,
        currency: configuredPricing.currency || 'NGN',
        method,
        customerId: user?.uid || lookup.payment?.customerId || 'guest',
        customerName: user?.fullName || lookup.payment?.customerName || lookup.invoice?.customerName || 'Guest Customer',
      });
      setPayResult({ success: result.success, reference: result.reference, message: result.message });
      await runLookup(lookup.bookingReference);
      setPayResult({ success: result.success, reference: result.reference, message: result.message });
    } catch (err: any) {
      setPayError(err?.message || 'Payment could not be completed. Please try again.');
    } finally {
      setPaying(false);
    }
  };

  const promptForEmail = (): string | null => {
    const value = window.prompt('Enter your email address for the Paystack payment receipt:');
    if (!value) return null;
    return value.trim();
  };

  const history = useMemo(() => {
    const all = getPayments();
    if (isAuthenticated && user) {
      const mine = all.filter((p) => p.customerId === user.uid);
      return (mine.length > 0 ? mine : all).slice(0, 8);
    }
    return all.slice(0, 6);
  }, [isAuthenticated, user, lookup.status, payResult]);

  const found = lookup.status === 'found' ? lookup : null;
  const amountDue = found?.invoice?.amount ?? found?.payment?.amount ?? 0;
  const statusVal = found?.payment?.status || found?.invoice?.paymentStatus || 'unpaid';
  const isPaid = statusVal === 'paid';
  const isPendingVerification = statusVal === 'payment_pending';

  return (
    <div className="page-enter">
      <PageHeader
        eyebrow="Payment"
        title="Pay for your shipment."
        description="Enter your booking or invoice reference to view your payment summary and complete payment."
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Pay Now' }]}
      />

      <section className="section-pad bg-surface">
        <div className="container-page">
          <div className="grid gap-8 lg:grid-cols-12">
            {/* Left: lookup + summary */}
            <div className="lg:col-span-7 space-y-6">
              <div className="rounded-2xl border border-line bg-white p-6 sm:p-8">
                <h2 className="text-lg font-bold text-ink">Find your booking</h2>
                <p className="mt-1 text-sm text-muted">Enter a booking reference, invoice reference, or tracking number.</p>

                <form onSubmit={handleLookup} className="mt-5 flex flex-col gap-3 sm:flex-row sm:gap-0">
                  <div className="relative flex-1">
                    <Search className="pointer-events-none absolute top-1/2 left-4 h-[18px] w-[18px] -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="e.g. BK-48210AX1 or INV-2026-100421"
                      className="h-[52px] w-full rounded-xl border border-line bg-white py-3 pr-4 pl-11 text-sm text-ink placeholder:text-slate-400 focus:border-gold focus:ring-2 focus:ring-gold/20 focus:outline-none sm:rounded-r-none sm:border-r-0"
                    />
                  </div>
                  <button
                    type="submit"
                    className="inline-flex h-[52px] items-center justify-center gap-2 rounded-xl bg-navy px-7 text-sm font-semibold text-white transition-colors hover:bg-navy-light sm:rounded-l-none"
                  >
                    Look up
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </form>

                <p className="mt-3 text-xs text-muted">
                  Demo references: <button type="button" className="font-medium text-navy underline decoration-slate-300 underline-offset-2" onClick={() => { setQuery('SLB-33017QP2'); setSearchParams({ref:'SLB-33017QP2'}); runLookup('SLB-33017QP2'); }}>SLB-33017QP2</button> (unpaid) · <button type="button" className="font-medium text-navy underline decoration-slate-300 underline-offset-2" onClick={() => { setQuery('SLI-2026-100421'); setSearchParams({ref:'SLI-2026-100421'}); runLookup('SLI-2026-100421'); }}>SLI-2026-100421</button> (paid demo)
                </p>
              </div>

              {lookup.status === 'loading' && (
                <div className="rounded-2xl border border-line bg-white p-8">
                  <div className="flex items-center gap-3 text-sm text-muted">
                    <span className="h-5 w-5 animate-spin rounded-full border-2 border-navy/10 border-t-gold" />
                    Looking up payment details...
                  </div>
                </div>
              )}

              {lookup.status === 'not_found' && (
                <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
                    <div>
                      <p className="text-sm font-semibold text-red-800">No record found</p>
                      <p className="mt-1 text-sm text-red-700">We couldn't find a booking or invoice matching that reference. Please check and try again.</p>
                    </div>
                  </div>
                </div>
              )}

              {found && (
                <div className="rounded-2xl border border-line bg-white p-6 sm:p-8">
                  <div className="flex flex-col gap-4 border-b border-line pb-6 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted">Payment summary</p>
                      <h2 className="mt-2 text-xl font-bold text-ink">{found.bookingReference}</h2>
                      {found.invoice && <p className="mt-1 text-sm text-muted">Invoice: {found.invoice.invoiceReference}</p>}
                    </div>
                    <PaymentStatusBadge status={found.payment?.status || found.invoice?.paymentStatus || 'unpaid'} />
                  </div>

                  <dl className="mt-6 grid gap-4 sm:grid-cols-2">
                    <SummaryItem label="Booking reference" value={found.bookingReference} />
                    <SummaryItem label="Invoice reference" value={found.invoice?.invoiceReference || found.payment?.invoiceReference || '—'} />
                    <SummaryItem label="Customer" value={found.invoice?.customerName || found.payment?.customerName || '—'} />
                    <SummaryItem label="Created" value={found.invoice ? formatDate(found.invoice.createdAt) : found.payment ? formatDate(found.payment.createdAt) : '—'} />
                    <SummaryItem label="Amount due" value={amountDue > 0 ? formatCurrency(amountDue) : 'To be confirmed'} highlight />
                    <SummaryItem label="Payment status" value={(found.payment?.status || found.invoice?.paymentStatus || 'unpaid').replace('_', ' ')} />
                  </dl>

                  {amountDue === 0 && !isPaid && (
                    <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                      <div className="flex items-start gap-3">
                        <Info className="mt-0.5 h-4 w-4 shrink-0" />
                        <p>
                          The shipping amount has not been configured yet. Sureliner Logistics needs to confirm the amount before {paystackEnabled ? 'Paystack checkout can be started' : 'payment can be completed'}. 
                          {!paystackEnabled && <> You can still run a <strong>simulated demo payment</strong> below to test the flow.</>}
                        </p>
                      </div>
                    </div>
                  )}

                  {payResult && (
                    <div className={cn("mt-6 rounded-xl border p-5", paystackEnabled ? "border-amber-200 bg-amber-50" : "border-emerald-200 bg-emerald-50")}>
                      <div className="flex items-start gap-3">
                        {paystackEnabled ? <Clock className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" /> : <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />}
                        <div>
                          <p className={cn("text-sm font-semibold", paystackEnabled ? "text-amber-900" : "text-emerald-900")}>
                            {paystackEnabled ? 'Payment callback received (awaiting verification)' : 'Simulated demo payment recorded'}
                          </p>
                          <p className={cn("mt-1 text-sm", paystackEnabled ? "text-amber-800" : "text-emerald-800")}>{payResult.message}</p>
                          <p className={cn("mt-2 text-xs", paystackEnabled ? "text-amber-700" : "text-emerald-700")}>Reference: {payResult.reference}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {payError && (
                    <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                      {payError}
                    </div>
                  )}

                  {isPendingVerification && !payResult && (
                    <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-5">
                      <div className="flex items-start gap-3">
                        <Clock className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
                        <div>
                          <p className="text-sm font-semibold text-amber-900">Payment pending verification</p>
                          <p className="mt-1 text-sm text-amber-800">A payment callback/reference has been recorded for this booking, but final confirmation requires server-side verification. If you have already paid, please contact Sureliner with your payment reference.</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {!isPaid && !isPendingVerification && (
                    <div className="mt-8 border-t border-line pt-6">
                      <h3 className="text-base font-bold text-ink">Choose payment method</h3>
                      <p className="mt-1 text-sm text-muted">
                        {paystackEnabled
                          ? 'Select a payment method. You will complete payment securely via Paystack.'
                          : 'Select a method to continue. This is a simulated demo flow — no real charge will be made.'}
                      </p>

                      <div className="mt-5 grid gap-3 sm:grid-cols-2">
                        {[
                          { id: 'card' as const, label: 'Card', desc: paystackEnabled ? 'Visa, Mastercard, Verve (Paystack)' : 'Visa, Mastercard, Verve (demo)', icon: CreditCard },
                          { id: 'bank_transfer' as const, label: 'Bank Transfer', desc: paystackEnabled ? 'Pay via bank transfer (Paystack)' : 'Transfer to confirmed account (demo)', icon: Landmark },
                          { id: 'ussd' as const, label: 'USSD', desc: paystackEnabled ? 'Pay with your bank USSD code (Paystack)' : 'Pay with bank USSD code (demo)', icon: Hash },
                          { id: 'cash' as const, label: 'Cash / Office', desc: 'Pay at Sureliner office (demo)', icon: Receipt },
                        ].filter((opt) => paystackEnabled ? opt.id !== 'cash' : true).map((opt) => (
                          <label
                            key={opt.id}
                            className={cn(
                              'flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors',
                              method === opt.id ? 'border-gold bg-gold-50/40 ring-1 ring-gold/30' : 'border-line hover:border-slate-300',
                            )}
                          >
                            <input
                              type="radio"
                              name="paymentMethod"
                              value={opt.id}
                              checked={method === opt.id}
                              onChange={() => setMethod(opt.id)}
                              className="mt-1 h-4 w-4 accent-[#F3A72F]"
                            />
                            <opt.icon className="mt-0.5 h-4 w-4 shrink-0 text-navy" />
                            <div>
                              <p className="text-sm font-semibold text-ink">{opt.label}</p>
                              <p className="mt-0.5 text-xs text-muted">{opt.desc}</p>
                            </div>
                          </label>
                        ))}
                      </div>

                      <div className="mt-6 rounded-xl bg-slate-50 p-4 text-xs text-muted">
                        <div className="flex items-start gap-2">
                          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
                          <p>
                            {paystackEnabled ? (
                              <>
                                <strong className="text-ink">Secured by Paystack:</strong> Card, bank transfer, and USSD payments are processed through Paystack. 
                                For production, verify transactions on your server using the Paystack secret key/webhook before final fulfillment.
                              </>
                            ) : (
                              <>
                                <strong className="text-ink">Demo mode:</strong> Clicking "Simulate Payment" will record a demo payment locally. No real money is charged.
                                To accept real payments, set <code className="rounded bg-slate-100 px-1 py-0.5">VITE_PAYSTACK_PUBLIC_KEY</code> in your environment.
                              </>
                            )}
                          </p>
                        </div>
                      </div>

                      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-sm text-muted">
                          Amount: <span className="font-semibold text-ink">{amountDue > 0 ? formatCurrency(amountDue) : `To be confirmed (${configuredPricing.currencySymbol || '₦'}0 demo)`}</span>
                        </p>
                        <Button onClick={handlePay} loading={paying} icon={<CreditCard className="h-4 w-4" />}>
                          {paying
                            ? 'Processing...'
                            : paystackEnabled
                              ? (method === 'cash' ? 'Cash Payment (Office)' : 'Pay with Paystack')
                              : 'Simulate Payment (Demo)'}
                        </Button>
                      </div>
                    </div>
                  )}

                  {isPaid && (
                    <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-5">
                      <div className="flex items-start gap-3">
                        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                        <div>
                          <p className="text-sm font-semibold text-emerald-900">Payment recorded</p>
                          <p className="mt-1 text-sm text-emerald-800">
                            This booking shows a paid status{found.payment?.paidAt ? ` (${formatDateTime(found.payment.paidAt)})` : ''}.
                          </p>
                          {found.payment?.description && <p className="mt-2 text-xs text-emerald-700">{found.payment.description}</p>}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Right: history */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-line bg-white p-6">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <h2 className="text-base font-bold text-ink">Transaction history</h2>
                    <p className="mt-1 text-sm text-muted">
                      {isAuthenticated ? 'Your recent payment records.' : 'Recent payment records (demo).'}
                    </p>
                  </div>
                  <Clock className="h-5 w-5 text-slate-400" />
                </div>

                <div className="mt-5 space-y-3">
                  {history.length === 0 ? (
                    <p className="text-sm text-muted py-6 text-center">No payment records yet.</p>
                  ) : (
                    history.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          const ref = p.bookingReference;
                          setQuery(ref);
                          setSearchParams({ ref });
                          runLookup(ref);
                        }}
                        className="flex w-full items-start justify-between gap-4 rounded-xl border border-line p-4 text-left transition-colors hover:border-gold/30 hover:bg-surface/60"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-ink">{p.bookingReference}</p>
                          <p className="mt-1 text-xs text-muted">{p.invoiceReference}</p>
                          <p className="mt-1 text-xs text-muted">{formatShortDate(p.createdAt)}</p>
                        </div>
                        <div className="shrink-0 text-right">
                          <p className="text-sm font-medium text-ink">{p.amount > 0 ? formatCurrency(p.amount) : 'TBC'}</p>
                          <div className="mt-2">
                            <PaymentStatusBadge status={p.status} />
                          </div>
                        </div>
                      </button>
                    ))
                  )}
                </div>

                {!isAuthenticated && (
                  <div className="mt-6 rounded-xl bg-surface p-4">
                    <p className="text-xs text-muted">
                      <Link to="/login" className="font-medium text-navy underline decoration-slate-300 underline-offset-2">Sign in</Link> to see your own payment history and manage invoices.
                    </p>
                  </div>
                )}

                {paystackEnabled && (
                  <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                    <p className="text-xs text-emerald-800">
                      <span className="font-semibold">Paystack is enabled.</span> Card, bank transfer, and USSD payments are processed through Paystack checkout.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function SummaryItem({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div>
      <dt className="text-xs text-muted">{label}</dt>
      <dd className={cn('mt-1 text-sm font-medium', highlight ? 'text-navy font-semibold' : 'text-ink', 'capitalize')}>{value}</dd>
    </div>
  );
}
