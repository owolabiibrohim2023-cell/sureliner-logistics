import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

interface StatCardProps {
  label: string;
  value: string | number;
  icon: ReactNode;
  trend?: string;
  tone?: 'default' | 'gold' | 'green' | 'blue' | 'red';
  className?: string;
}

const toneMap = {
  default: 'bg-navy/5 text-navy',
  gold: 'bg-gold/10 text-gold-dark',
  green: 'bg-emerald-50 text-emerald-600',
  blue: 'bg-sky-50 text-sky-600',
  red: 'bg-red-50 text-red-600',
};

export function StatCard({ label, value, icon, trend, tone = 'default', className }: StatCardProps) {
  return (
    <div className={cn('rounded-2xl border border-line bg-white p-5 shadow-sm', className)}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-muted">{label}</p>
          <p className="mt-2 text-2xl font-extrabold tracking-tight text-ink">{value}</p>
          {trend && <p className="mt-2 text-xs text-muted">{trend}</p>}
        </div>
        <div className={cn('flex h-11 w-11 shrink-0 items-center justify-center rounded-xl', toneMap[tone])}>
          {icon}
        </div>
      </div>
    </div>
  );
}
