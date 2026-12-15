import { cn } from '@/utils/cn';
import type { ShipmentStatus, PaymentStatus } from '@/types';
import { SHIPMENT_STATUS_LABELS, PAYMENT_STATUS_LABELS } from '@/utils/constants';
import { statusTone, paymentTone } from '@/utils/shipment';

type Tone = 'neutral' | 'info' | 'warning' | 'success' | 'danger' | 'gold';

const toneClasses: Record<Tone, string> = {
  neutral: 'bg-slate-100 text-slate-700 ring-slate-200',
  info: 'bg-sky-50 text-sky-700 ring-sky-200',
  warning: 'bg-amber-50 text-amber-700 ring-amber-200',
  success: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  danger: 'bg-red-50 text-red-700 ring-red-200',
  gold: 'bg-gold-50 text-[#A16207] ring-amber-200',
};

interface BadgeProps {
  children: React.ReactNode;
  tone?: Tone;
  className?: string;
  dot?: boolean;
}

export function Badge({ children, tone = 'neutral', className, dot }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold tracking-wide ring-1 ring-inset whitespace-nowrap',
        toneClasses[tone],
        className,
      )}
    >
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current opacity-80" />}
      {children}
    </span>
  );
}

export function ShipmentStatusBadge({ status, className }: { status: ShipmentStatus; className?: string }) {
  return (
    <Badge tone={statusTone(status)} dot className={className}>
      {SHIPMENT_STATUS_LABELS[status]}
    </Badge>
  );
}

export function PaymentStatusBadge({ status, className }: { status: PaymentStatus; className?: string }) {
  return (
    <Badge tone={paymentTone(status)} dot className={className}>
      {PAYMENT_STATUS_LABELS[status]}
    </Badge>
  );
}
