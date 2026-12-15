import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Package,
  User,
  MapPin,
  Truck,
  ClipboardCheck,
  Info,
  ShieldCheck,
} from 'lucide-react';
import { Input } from '@/components/common/Input';
import { Select } from '@/components/common/Select';
import { Textarea } from '@/components/common/Textarea';
import { Button, LinkButton } from '@/components/common/Button';
import { useAuth } from '@/context/AuthContext';
import { createBooking } from '@/services/shipmentService';
import type { Shipment, Invoice, PaymentRecord } from '@/types';
import { NIGERIAN_STATES, PACKAGE_CATEGORIES } from '@/utils/constants';
import { getPricingConfig, getPricingSettings } from '@/services/configService';
import { cn } from '@/utils/cn';
import { formatCurrency } from '@/utils/format';

const schema = z.object({
  senderFullName: z.string().min(2, 'Full name is required.'),
  senderPhone: z.string().min(7, 'Enter a valid phone number.'),
  senderEmail: z.string().email('Enter a valid email address.'),
  senderAddress: z.string().min(5, 'Pickup address is required.'),
  senderCity: z.string().min(2, 'City is required.'),
  senderState: z.string().min(2, 'State is required.'),
  senderCountry: z.string().min(2, 'Country is required.'),

  receiverFullName: z.string().min(2, 'Full name is required.'),
  receiverPhone: z.string().min(7, 'Enter a valid phone number.'),
  receiverEmail: z.string().email('Enter a valid email address.').or(z.literal('')).optional(),
  receiverAddress: z.string().min(5, 'Delivery address is required.'),
  receiverCity: z.string().min(2, 'City is required.'),
  receiverState: z.string().min(2, 'State/region is required.'),
  receiverCountry: z.string().min(2, 'Country is required.'),

  packageDescription: z.string().min(3, 'Please describe the package.'),
  packageCategory: z.string().min(1, 'Select a package category.'),
  weight: z.string().min(1, 'Select a weight range.'),
  quantity: z.coerce.number().int().min(1, 'Quantity must be at least 1.').max(999, 'Quantity is too large.'),
  dimensions: z.string().optional().default(''),
  specialInstructions: z.string().optional().default(''),

  shippingMethod: z.string().min(1, 'Select a shipping method.'),
  pickupPreference: z.enum(['pickup', 'dropoff']),
  deliveryPreference: z.enum(['door_delivery', 'pickup_point']),

  termsAccepted: z.literal(true, {
    message: 'You must accept the Terms and Conditions and Privacy Policy before placing a booking.',
  }),
});

type FormValues = z.input<typeof schema>;

const steps = [
  { id: 1, label: 'Sender', icon: User },
  { id: 2, label: 'Receiver', icon: MapPin },
  { id: 3, label: 'Package', icon: Package },
  { id: 4, label: 'Shipping', icon: Truck },
  { id: 5, label: 'Review', icon: ClipboardCheck },
  { id: 6, label: 'Confirm', icon: ShieldCheck },
] as const;

const stepFields: Record<number, (keyof FormValues)[]> = {
  1: ['senderFullName', 'senderPhone', 'senderEmail', 'senderAddress', 'senderCity', 'senderState', 'senderCountry'],
  2: ['receiverFullName', 'receiverPhone', 'receiverEmail', 'receiverAddress', 'receiverCity', 'receiverState', 'receiverCountry'],
  3: ['packageDescription', 'packageCategory', 'weight', 'quantity', 'dimensions', 'specialInstructions'],
  4: ['shippingMethod', 'pickupPreference', 'deliveryPreference'],
  5: [],
  6: ['termsAccepted'],
};

interface BookingFlowProps {
  mode?: 'public' | 'dashboard';
  onCompleted?: (result: { shipment: Shipment; invoice: Invoice; payment: PaymentRecord }) => void;
}

export function BookingFlow({ mode = 'public', onCompleted }: BookingFlowProps) {
  const { user } = useAuth();
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{ shipment: Shipment; invoice: Invoice; payment: PaymentRecord } | null>(null);

  const {
    register,
    handleSubmit,
    trigger,
    watch,
    setValue,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      senderFullName: '',
      senderPhone: '',
      senderEmail: '',
      senderAddress: '',
      senderCity: 'Abuja',
      senderState: 'FCT - Abuja',
      senderCountry: 'Nigeria',
      receiverFullName: '',
      receiverPhone: '',
      receiverEmail: '',
      receiverAddress: '',
      receiverCity: '',
      receiverState: '',
      receiverCountry: '',
      packageDescription: '',
      packageCategory: '',
      weight: '',
      quantity: 1,
      dimensions: '',
      specialInstructions: '',
      shippingMethod: '',
      pickupPreference: 'dropoff',
      deliveryPreference: 'door_delivery',
      termsAccepted: false as unknown as true,
    },
    mode: 'onTouched',
  });

  // Prefill sender from logged-in user
  useEffect(() => {
    if (user) {
      setValue('senderFullName', user.fullName || '', { shouldValidate: false });
      setValue('senderEmail', user.email || '', { shouldValidate: false });
      setValue('senderPhone', user.phone || '', { shouldValidate: false });
    }
  }, [user, setValue]);

  const values = watch();
  const shippingMethods = getPricingConfig().filter((m) => m.active);
  const pricingSettings = getPricingSettings();

  const selectedMethod = shippingMethods.find((m) => m.id === values.shippingMethod);
  const estimate = useMemo(() => {
    const weightNum = parseWeight(values.weight);
    const method = shippingMethods.find((m) => m.id === values.shippingMethod);
    if (!pricingSettings.pricingEnabled || !method || (method.basePrice === 0 && method.perKg === 0)) {
      return { available: false, amount: 0, note: pricingSettings.pricingNote };
    }
    const amount = (method.basePrice + method.perKg * Math.max(0, weightNum)) * Math.max(1, Number(values.quantity) || 1);
    return { available: true, amount, note: 'Estimate based on configured pricing. Final amount may vary by destination, weight and handling.' };
  }, [values.shippingMethod, values.weight, values.quantity, shippingMethods, pricingSettings]);

  const goNext = async () => {
    const fields = stepFields[step];
    const valid = await trigger(fields as any);
    if (!valid) return;
    setStep((s) => Math.min(6, s + 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goBack = () => {
    setStep((s) => Math.max(1, s - 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const onSubmit = async (data: FormValues) => {
    setSubmitting(true);
    try {
      await new Promise((r) => setTimeout(r, 900));
      const customerId = user?.uid || 'guest';
      const res = createBooking({
        sender: {
          fullName: data.senderFullName,
          phone: data.senderPhone,
          email: data.senderEmail,
          address: data.senderAddress,
          city: data.senderCity,
          state: data.senderState,
          country: data.senderCountry,
        },
        receiver: {
          fullName: data.receiverFullName,
          phone: data.receiverPhone,
          email: data.receiverEmail || undefined,
          address: data.receiverAddress,
          city: data.receiverCity,
          state: data.receiverState,
          country: data.receiverCountry,
        },
        package: {
          description: data.packageDescription,
          category: data.packageCategory,
          weight: data.weight,
          quantity: Number(data.quantity) || 1,
          dimensions: data.dimensions || undefined,
          specialInstructions: data.specialInstructions || undefined,
        },
        shippingMethod: data.shippingMethod,
        pickupPreference: data.pickupPreference,
        deliveryPreference: data.deliveryPreference,
        termsAccepted: true,
        termsAcceptedAt: new Date().toISOString(),
      }, customerId);
      setResult(res);
      onCompleted?.(res);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSubmitting(false);
    }
  };

  if (result) {
    return <BookingConfirmation result={result} mode={mode} onNew={() => { setResult(null); setStep(1); }} />;
  }

  return (
    <div className="mx-auto max-w-5xl">
      {/* Stepper */}
      <div className="mb-8 overflow-x-auto">
        <div className="flex min-w-[760px] items-center gap-0">
          {steps.map((s, i) => {
            const active = step === s.id;
            const done = step > s.id;
            const Icon = s.icon;
            return (
              <div key={s.id} className="flex flex-1 items-center">
                <button
                  type="button"
                  onClick={() => { if (done) setStep(s.id); }}
                  className={cn('flex items-center gap-3 rounded-xl px-3 py-2 text-left', done && 'cursor-pointer')}
                  disabled={!done && !active}
                >
                  <div
                    className={cn(
                      'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border text-sm font-semibold transition-colors',
                      done && 'border-teal bg-teal text-white',
                      active && 'border-navy bg-navy text-white',
                      !done && !active && 'border-line bg-white text-slate-400',
                    )}
                  >
                    {done ? <CheckCircle2 className="h-5 w-5" /> : <Icon className="h-[18px] w-[18px]" />}
                  </div>
                  <div className="hidden sm:block">
                    <p className={cn('text-xs font-medium', active ? 'text-navy' : done ? 'text-teal' : 'text-slate-400')}>
                      Step {s.id}
                    </p>
                    <p className={cn('text-sm font-semibold', active || done ? 'text-ink' : 'text-slate-400')}>{s.label}</p>
                  </div>
                </button>
                {i < steps.length - 1 && (
                  <div className={cn('mx-2 h-px flex-1', done ? 'bg-teal' : 'bg-line')} />
                )}
              </div>
            );
          })}
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="rounded-2xl border border-line bg-white p-6 sm:p-8">
              {step === 1 && (
                <div>
                  <StepHeading title="Sender information" description="Who is sending this shipment? We'll use this for pickup and contact." />
                  <div className="mt-6 grid gap-5 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <Input label="Full name" required placeholder="e.g. Chidera Okonkwo" {...register('senderFullName')} error={errors.senderFullName?.message} />
                    </div>
                    <Input label="Phone number" required placeholder="e.g. 0813 420 2759" {...register('senderPhone')} error={errors.senderPhone?.message} />
                    <Input label="Email address" required type="email" placeholder="you@example.com" {...register('senderEmail')} error={errors.senderEmail?.message} />
                    <div className="sm:col-span-2">
                      <Input label="Pickup address" required placeholder="Street address" {...register('senderAddress')} error={errors.senderAddress?.message} />
                    </div>
                    <Input label="City" required placeholder="e.g. Abuja" {...register('senderCity')} error={errors.senderCity?.message} />
                    <Select label="State" required {...register('senderState')} error={errors.senderState?.message} placeholder="Select state">
                      {NIGERIAN_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </Select>
                    <div className="sm:col-span-2">
                      <Input label="Country" required {...register('senderCountry')} error={errors.senderCountry?.message} />
                    </div>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div>
                  <StepHeading title="Receiver information" description="Where should this shipment be delivered?" />
                  <div className="mt-6 grid gap-5 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <Input label="Full name" required placeholder="Receiver's full name" {...register('receiverFullName')} error={errors.receiverFullName?.message} />
                    </div>
                    <Input label="Phone number" required placeholder="Receiver phone number" {...register('receiverPhone')} error={errors.receiverPhone?.message} />
                    <Input label="Email address (optional)" type="email" placeholder="receiver@example.com" {...register('receiverEmail')} error={errors.receiverEmail?.message} />
                    <div className="sm:col-span-2">
                      <Input label="Delivery address" required placeholder="Street address" {...register('receiverAddress')} error={errors.receiverAddress?.message} />
                    </div>
                    <Input label="City" required placeholder="e.g. London" {...register('receiverCity')} error={errors.receiverCity?.message} />
                    <Input label="State / Region" required placeholder="e.g. Greater London" {...register('receiverState')} error={errors.receiverState?.message} />
                    <div className="sm:col-span-2">
                      <Input label="Country" required placeholder="e.g. United Kingdom" {...register('receiverCountry')} error={errors.receiverCountry?.message} />
                    </div>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div>
                  <StepHeading title="Package details" description="Tell us what you're sending so we can handle it properly." />
                  <div className="mt-6 grid gap-5 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <Textarea label="Package description" required placeholder="Describe the item(s) you're shipping" {...register('packageDescription')} error={errors.packageDescription?.message} />
                    </div>
                    <Select label="Package category" required {...register('packageCategory')} error={errors.packageCategory?.message} placeholder="Select a category">
                      {PACKAGE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                    </Select>
                    <Select label="Estimated weight" required {...register('weight')} error={errors.weight?.message} placeholder="Select weight range">
                      <option value="0-1">0 – 1 kg</option>
                      <option value="1-5">1 – 5 kg</option>
                      <option value="5-10">5 – 10 kg</option>
                      <option value="10-20">10 – 20 kg</option>
                      <option value="20-50">20 – 50 kg</option>
                      <option value="50+">50+ kg (contact us)</option>
                    </Select>
                    <Input label="Quantity" required type="number" min={1} {...register('quantity')} error={errors.quantity?.message} />
                    <Input label="Dimensions (optional)" placeholder="e.g. 30cm x 20cm x 10cm" {...register('dimensions')} error={errors.dimensions?.message} />
                    <div className="sm:col-span-2">
                      <Textarea label="Special instructions (optional)" placeholder="Fragile, keep upright, handle with care, etc." {...register('specialInstructions')} error={errors.specialInstructions?.message} rows={3} />
                    </div>
                  </div>
                </div>
              )}

              {step === 4 && (
                <div>
                  <StepHeading title="Shipping preferences" description="Choose how you'd like this shipment handled. Final availability and pricing are confirmed by Sureliner." />
                  <div className="mt-6 space-y-6">
                    <div>
                      <label className="block text-sm font-medium text-ink mb-3">Shipping method <span className="text-red-500">*</span></label>
                      <div className="grid gap-3 sm:grid-cols-2">
                        {shippingMethods.map((method) => (
                          <label
                            key={method.id}
                            className={cn(
                              'relative flex cursor-pointer gap-4 rounded-xl border p-4 transition-all',
                              values.shippingMethod === method.id ? 'border-teal bg-teal/5 ring-1 ring-teal/30' : 'border-line bg-white hover:border-slate-300',
                            )}
                          >
                            <input type="radio" value={method.id} {...register('shippingMethod')} className="mt-1 h-4 w-4 border-line text-teal focus:ring-teal/30" />
                            <div>
                              <p className="text-sm font-semibold text-ink">{method.name}</p>
                              <p className="mt-1 text-xs leading-relaxed text-muted">{method.description}</p>
                            </div>
                          </label>
                        ))}
                      </div>
                      {errors.shippingMethod && <p className="mt-2 text-xs text-red-600">{errors.shippingMethod.message}</p>}
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                      <Select label="Pickup preference" required {...register('pickupPreference')} error={errors.pickupPreference?.message}>
                        <option value="dropoff">Drop off at Sureliner office</option>
                        <option value="pickup">Request pickup (subject to availability)</option>
                      </Select>
                      <Select label="Delivery preference" required {...register('deliveryPreference')} error={errors.deliveryPreference?.message}>
                        <option value="door_delivery">Door delivery</option>
                        <option value="pickup_point">Pickup point / collection</option>
                      </Select>
                    </div>

                    <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                      <div className="flex gap-3">
                        <Info className="mt-0.5 h-4 w-4 shrink-0" />
                        <div>
                          <p className="font-semibold">Pricing confirmation</p>
                          <p className="mt-1 text-amber-800">
                            {estimate.available
                              ? `${estimate.note} Estimated amount: ${formatCurrency(estimate.amount, pricingSettings.currency)}.`
                              : 'Shipping price will be confirmed by Sureliner Logistics. You can place this booking request and complete payment once the amount is confirmed.'}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {step === 5 && (
                <div>
                  <StepHeading title="Review your booking" description="Confirm the details below before accepting the terms and placing your booking." />
                  <div className="mt-6 space-y-5">
                    <ReviewSection title="Sender" onEdit={() => setStep(1)}>
                      <ReviewRow label="Name" value={values.senderFullName} />
                      <ReviewRow label="Phone" value={values.senderPhone} />
                      <ReviewRow label="Email" value={values.senderEmail} />
                      <ReviewRow label="Address" value={`${values.senderAddress}, ${values.senderCity}, ${values.senderState}, ${values.senderCountry}`} />
                    </ReviewSection>
                    <ReviewSection title="Receiver" onEdit={() => setStep(2)}>
                      <ReviewRow label="Name" value={values.receiverFullName} />
                      <ReviewRow label="Phone" value={values.receiverPhone} />
                      <ReviewRow label="Email" value={values.receiverEmail || '—'} />
                      <ReviewRow label="Address" value={`${values.receiverAddress}, ${values.receiverCity}, ${values.receiverState}, ${values.receiverCountry}`} />
                    </ReviewSection>
                    <ReviewSection title="Package" onEdit={() => setStep(3)}>
                      <ReviewRow label="Description" value={values.packageDescription} />
                      <ReviewRow label="Category" value={values.packageCategory} />
                      <ReviewRow label="Weight" value={formatWeight(values.weight)} />
                      <ReviewRow label="Quantity" value={String(values.quantity)} />
                      {values.dimensions && <ReviewRow label="Dimensions" value={values.dimensions} />}
                      {values.specialInstructions && <ReviewRow label="Instructions" value={values.specialInstructions} />}
                    </ReviewSection>
                    <ReviewSection title="Shipping" onEdit={() => setStep(4)}>
                      <ReviewRow label="Method" value={selectedMethod?.name || values.shippingMethod} />
                      <ReviewRow label="Pickup" value={values.pickupPreference === 'pickup' ? 'Pickup requested' : 'Drop off at Sureliner office'} />
                      <ReviewRow label="Delivery" value={values.deliveryPreference === 'door_delivery' ? 'Door delivery' : 'Pickup point / collection'} />
                      <ReviewRow label="Estimated cost" value={estimate.available ? formatCurrency(estimate.amount, pricingSettings.currency) : 'To be confirmed by Sureliner'} />
                    </ReviewSection>

                    <div className="rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm text-blue-900">
                      <p className="font-semibold">Before you continue</p>
                      <ul className="mt-2 space-y-1 text-blue-800 list-disc pl-5">
                        <li>Payment confirms your transaction only after server-side verification.</li>
                        <li>Carrier tracking numbers are issued after payment confirmation and shipment processing.</li>
                        <li>You will be asked to accept the Terms & Conditions and Privacy Policy on the next step.</li>
                      </ul>
                    </div>
                  </div>
                </div>
              )}

              {step === 6 && (
                <div>
                  <StepHeading title="Terms & confirmation" description="Review the service terms and confirm your booking request." />
                  <div className="mt-6 space-y-5">
                    <div className="rounded-xl border border-line bg-slate-50 p-5 text-sm text-muted space-y-3">
                      <p className="font-semibold text-ink">Key terms (summary)</p>
                      <ul className="list-disc pl-5 space-y-1.5">
                        <li>Shipping availability, pricing and delivery timelines depend on destination, package details, carrier and operational conditions.</li>
                        <li>Payment is confirmed only after secure server-side verification.</li>
                        <li>A carrier tracking number is issued after payment confirmation and shipment processing, not immediately at booking.</li>
                        <li>Tracking updates depend on the selected carrier's systems and scans.</li>
                        <li>Prohibited, restricted or improperly declared items may be refused or delayed.</li>
                      </ul>
                      <p>
                        Read the full{' '}
                        <Link to="/terms-and-conditions" className="font-medium text-teal hover:text-teal-dark underline underline-offset-2" target="_blank">Terms & Conditions</Link>
                        {' '}and{' '}
                        <Link to="/privacy" className="font-medium text-teal hover:text-teal-dark underline underline-offset-2" target="_blank">Privacy Policy</Link>.
                      </p>
                    </div>

                    <label className={cn('flex items-start gap-3 rounded-xl border p-4 text-sm', errors.termsAccepted ? 'border-red-200 bg-red-50' : 'border-line bg-white')}>
                      <input
                        type="checkbox"
                        className="mt-1 h-4 w-4 rounded border-slate-300 text-teal focus:ring-teal/30"
                        {...register('termsAccepted')}
                      />
                      <span className="text-ink">
                        <span className="font-medium">I agree to the Sureliner Logistics Terms & Conditions and Privacy Policy.</span>
                        <span className="block mt-1 text-xs text-muted">Required before booking/payment. This acceptance will be recorded with a timestamp.</span>
                      </span>
                    </label>
                    {errors.termsAccepted && <p className="text-xs text-red-600">{errors.termsAccepted.message}</p>}
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="mt-8 flex flex-col-reverse gap-3 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  {step > 1 ? (
                    <Button type="button" variant="ghost" onClick={goBack} icon={<ArrowLeft className="h-4 w-4" />}>
                      Back
                    </Button>
                  ) : (
                    <span />
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <p className="hidden text-xs text-muted sm:block">Step {step} of {steps.length}</p>
                  {step < 6 ? (
                    <Button type="button" onClick={goNext} iconRight={<ArrowRight className="h-4 w-4" />}>
                      Continue
                    </Button>
                  ) : (
                    <Button type="submit" loading={submitting} icon={<CheckCircle2 className="h-4 w-4" />}>
                      {submitting ? 'Placing booking...' : 'Place Booking'}
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Summary sidebar */}
          <div className="lg:col-span-4">
            <div className="rounded-2xl border border-line bg-white p-6 lg:sticky lg:top-24">
              <h3 className="text-sm font-bold text-ink">Booking summary</h3>
              <div className="mt-5 space-y-4 text-sm">
                <SummaryRow label="From" value={values.senderCity ? `${values.senderCity}, ${values.senderCountry || 'Nigeria'}` : '—'} />
                <SummaryRow label="To" value={values.receiverCity ? `${values.receiverCity}, ${values.receiverCountry || ''}` : '—'} />
                <SummaryRow label="Package" value={values.packageCategory || '—'} />
                <SummaryRow label="Weight" value={formatWeight(values.weight)} />
                <SummaryRow label="Method" value={selectedMethod?.name || '—'} />
                <div className="border-t border-line pt-4">
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="text-muted">Estimated cost</span>
                    <span className="text-base font-bold text-ink">
                      {estimate.available ? formatCurrency(estimate.amount, pricingSettings.currency) : 'TBC'}
                    </span>
                  </div>
                  {!estimate.available && (
                    <p className="mt-2 text-xs text-muted">Pricing will be confirmed by Sureliner Logistics before payment is finalised.</p>
                  )}
                </div>
              </div>

              <div className="mt-6 rounded-xl bg-slate-50 p-4">
                <div className="flex gap-3">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-teal" />
                  <p className="text-xs leading-relaxed text-muted">
                    Your internal booking reference is generated now. The <span className="font-medium text-ink">carrier tracking number</span> is issued after payment is confirmed and your shipment is processed.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}

function StepHeading({ title, description }: { title: string; description: string }) {
  return (
    <div>
      <h2 className="text-xl font-bold tracking-tight text-ink">{title}</h2>
      <p className="mt-1.5 text-sm text-muted">{description}</p>
    </div>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <span className="text-muted">{label}</span>
      <span className="text-right font-medium text-ink">{value}</span>
    </div>
  );
}

function ReviewSection({ title, onEdit, children }: { title: string; onEdit: () => void; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-line">
      <div className="flex items-center justify-between border-b border-line bg-slate-50/60 px-4 py-3">
        <h3 className="text-sm font-semibold text-ink">{title}</h3>
        <button type="button" onClick={onEdit} className="text-xs font-semibold text-teal hover:text-teal-dark">Edit</button>
      </div>
      <dl className="divide-y divide-line/70 px-4">{children}</dl>
    </div>
  );
}

function ReviewRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid grid-cols-3 gap-3 py-3 text-sm">
      <dt className="text-muted">{label}</dt>
      <dd className="col-span-2 font-medium text-ink break-words">{value || '—'}</dd>
    </div>
  );
}

function parseWeight(weight: string): number {
  const map: Record<string, number> = { '0-1': 1, '1-5': 5, '5-10': 10, '10-20': 20, '20-50': 50, '50+': 60 };
  return map[weight] || 0;
}

function formatWeight(weight: string): string {
  const map: Record<string, string> = { '0-1': '0 – 1 kg', '1-5': '1 – 5 kg', '5-10': '5 – 10 kg', '10-20': '10 – 20 kg', '20-50': '20 – 50 kg', '50+': '50+ kg' };
  return map[weight] || '—';
}

function BookingConfirmation({
  result,
  mode,
  onNew,
}: {
  result: { shipment: Shipment; invoice: Invoice; payment: PaymentRecord };
  mode: 'public' | 'dashboard';
  onNew: () => void;
}) {
  const { shipment } = result;
  return (
    <div className="mx-auto max-w-2xl">
      <div className="rounded-2xl border border-line bg-white p-8 sm:p-10 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-teal/10 text-teal">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <p className="mt-6 text-xs font-semibold tracking-[0.18em] uppercase text-teal">Booking Confirmed</p>
        <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-ink">Your shipment booking has been created</h2>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted">
          Your booking has been received. Payment confirmation is required before processing. The carrier tracking number will be issued after payment is confirmed and your shipment is processed.
        </p>

        <div className="mt-8 rounded-xl border border-line bg-slate-50 p-5 text-left">
          <div className="grid gap-4 sm:grid-cols-2 text-sm">
            <div>
              <p className="text-xs font-medium tracking-wide text-muted uppercase">Booking reference</p>
              <p className="mt-1 font-bold text-ink">{shipment.bookingReference}</p>
            </div>
            <div>
              <p className="text-xs font-medium tracking-wide text-muted uppercase">Internal tracking ID</p>
              <p className="mt-1 font-bold text-ink">{shipment.trackingNumber}</p>
            </div>
            <div>
              <p className="text-xs font-medium tracking-wide text-muted uppercase">From</p>
              <p className="mt-1 text-ink">{shipment.sender.city}, {shipment.sender.country}</p>
            </div>
            <div>
              <p className="text-xs font-medium tracking-wide text-muted uppercase">To</p>
              <p className="mt-1 text-ink">{shipment.receiver.city}, {shipment.receiver.country}</p>
            </div>
          </div>
          <p className="mt-4 text-xs text-muted">Carrier tracking number: <span className="font-medium text-ink">Will be issued after payment confirmation and processing.</span></p>
        </div>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <LinkButton to={`/pay?ref=${encodeURIComponent(shipment.bookingReference)}`} variant="primary">
            Proceed to Payment
          </LinkButton>
          {mode === 'dashboard' ? (
            <LinkButton to="/dashboard/shipments" variant="outline">View My Shipments</LinkButton>
          ) : (
            <LinkButton to="/track-shipment" variant="outline">Track Shipment</LinkButton>
          )}
        </div>

        <button type="button" onClick={onNew} className="mt-6 text-sm font-medium text-muted hover:text-ink underline underline-offset-4">
          Create another booking
        </button>
      </div>
    </div>
  );
}
