import { Check, CircleDot, Clock, XCircle } from 'lucide-react';
import { cn } from '@/utils/cn';
import type { Shipment, ShipmentStatus } from '@/types';
import { SHIPMENT_STATUS_LABELS, SHIPMENT_STATUS_ORDER } from '@/utils/constants';
import { formatDateTime } from '@/utils/format';

interface TrackingTimelineProps {
  shipment: Shipment;
  compact?: boolean;
}

export function TrackingTimeline({ shipment, compact = false }: TrackingTimelineProps) {
  const { status: currentStatus, events } = shipment;
  const isCancelled = currentStatus === 'cancelled';

  // Build a map of latest event per status
  const eventByStatus = new Map<ShipmentStatus, (typeof events)[number]>();
  for (const ev of events) {
    const existing = eventByStatus.get(ev.status);
    if (!existing || +new Date(ev.timestamp) > +new Date(existing.timestamp)) {
      eventByStatus.set(ev.status, ev);
    }
  }

  const currentIndex = SHIPMENT_STATUS_ORDER.indexOf(currentStatus);

  const steps = SHIPMENT_STATUS_ORDER.map((status, index) => {
    let state: 'completed' | 'current' | 'pending' = 'pending';
    if (isCancelled) {
      // if cancelled, mark steps that have events as completed, rest pending
      if (eventByStatus.has(status)) state = 'completed';
    } else if (currentIndex === -1) {
      if (eventByStatus.has(status)) state = 'completed';
    } else if (index < currentIndex) {
      state = 'completed';
    } else if (index === currentIndex) {
      state = 'current';
    } else {
      state = 'pending';
    }
    return {
      status,
      label: SHIPMENT_STATUS_LABELS[status],
      state,
      event: eventByStatus.get(status),
    };
  });

  // If cancelled, append a cancelled step
  const cancelledEvent = eventByStatus.get('cancelled');

  return (
    <div className="space-y-0">
      {steps.map((step, index) => {
        const isLast = index === steps.length - 1 && !isCancelled;
        return (
          <div key={step.status} className="flex gap-4">
            <div className="flex flex-col items-center">
              <div
                className={cn(
                  'flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2',
                  step.state === 'completed' && 'border-gold bg-gold text-navy',
                  step.state === 'current' && 'border-gold bg-gold/10 text-gold',
                  step.state === 'pending' && 'border-slate-200 bg-white text-slate-300',
                )}
              >
                {step.state === 'completed' ? (
                  <Check className="h-4 w-4" strokeWidth={2.5} />
                ) : step.state === 'current' ? (
                  <CircleDot className="h-4 w-4" />
                ) : (
                  <Clock className="h-4 w-4" />
                )}
              </div>
              {!isLast && (
                <div
                  className={cn(
                    'w-0.5 flex-1 min-h-[28px]',
                    step.state === 'completed' ? 'bg-gold/50' : 'bg-slate-200',
                  )}
                />
              )}
              {isLast && isCancelled && <div className="w-0.5 flex-1 min-h-[28px] bg-red-200" />}
            </div>
            <div className={cn('pb-7', (isLast && !isCancelled) && 'pb-0')}>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <p
                  className={cn(
                    'text-sm font-semibold',
                    step.state === 'completed' && 'text-ink',
                    step.state === 'current' && 'text-gold-dark',
                    step.state === 'pending' && 'text-slate-400',
                  )}
                >
                  {step.label}
                </p>
                {step.state === 'current' && (
                  <span className="inline-flex rounded-full bg-gold/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-gold-dark">
                    Current
                  </span>
                )}
              </div>
              {step.event ? (
                <div className="mt-1.5 space-y-1">
                  <p className="text-sm text-muted">{step.event.description}</p>
                  <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-500">
                    <span>{formatDateTime(step.event.timestamp)}</span>
                    {step.event.location && <span>• {step.event.location}</span>}
                  </div>
                </div>
              ) : (
                <p className="mt-1.5 text-sm text-slate-400">
                  {step.state === 'pending' ? 'Pending' : 'No details recorded yet.'}
                </p>
              )}
            </div>
          </div>
        );
      })}

      {isCancelled && (
        <div className="flex gap-4">
          <div className="flex flex-col items-center">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-red-300 bg-red-50 text-red-600">
              <XCircle className="h-4 w-4" />
            </div>
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <p className="text-sm font-semibold text-red-700">Cancelled</p>
              <span className="inline-flex rounded-full bg-red-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-red-700">
                Current
              </span>
            </div>
            {cancelledEvent ? (
              <div className="mt-1.5 space-y-1">
                <p className="text-sm text-muted">{cancelledEvent.description}</p>
                <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-500">
                  <span>{formatDateTime(cancelledEvent.timestamp)}</span>
                  {cancelledEvent.location && <span>• {cancelledEvent.location}</span>}
                </div>
              </div>
            ) : (
              <p className="mt-1.5 text-sm text-muted">This shipment has been cancelled.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
