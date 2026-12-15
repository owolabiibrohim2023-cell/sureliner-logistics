import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link, type LinkProps } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { cn } from '@/utils/cn';

type Variant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'navy' | 'danger' | 'white';
type Size = 'sm' | 'md' | 'lg';

interface CommonProps {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  icon?: ReactNode;
  iconRight?: ReactNode;
  fullWidth?: boolean;
  className?: string;
  children?: ReactNode;
}

type ButtonProps = CommonProps &
  ButtonHTMLAttributes<HTMLButtonElement> & {
    to?: undefined;
  };

type LinkButtonProps = CommonProps &
  Omit<LinkProps, 'className'> & {
    to: string;
    disabled?: boolean;
  };

const base =
  'inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-55 active:translate-y-[1px]';

const variants: Record<Variant, string> = {
  primary:
    'bg-accent text-navy hover:bg-accent-dark shadow-sm hover:shadow-md',
  secondary:
    'bg-navy text-white hover:bg-navy-light shadow-sm hover:shadow-md',
  outline:
    'border border-navy/20 bg-transparent text-navy hover:bg-navy/5 hover:border-navy/35',
  ghost:
    'bg-transparent text-navy hover:bg-navy/5',
  navy:
    'bg-navy text-white hover:bg-navy-light',
  danger:
    'bg-red-600 text-white hover:bg-red-700',
  white:
    'bg-white text-navy hover:bg-slate-50 shadow-sm',
};

const sizes: Record<Size, string> = {
  sm: 'h-9 px-4 text-sm',
  md: 'h-11 px-5 text-sm',
  lg: 'h-12 px-7 text-[0.95rem]',
};

export function buttonClasses({
  variant = 'primary',
  size = 'md',
  fullWidth,
  className,
}: Pick<CommonProps, 'variant' | 'size' | 'fullWidth' | 'className'>) {
  return cn(base, variants[variant], sizes[size], fullWidth && 'w-full', className);
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading,
  icon,
  iconRight,
  fullWidth,
  className,
  children,
  disabled,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={buttonClasses({ variant, size, fullWidth, className })}
      {...props}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : icon}
      <span>{children}</span>
      {!loading && iconRight}
    </button>
  );
}

export function LinkButton({
  to,
  variant = 'primary',
  size = 'md',
  loading,
  icon,
  iconRight,
  fullWidth,
  className,
  children,
  disabled,
  ...props
}: LinkButtonProps) {
  if (disabled) {
    return (
      <span className={cn(buttonClasses({ variant, size, fullWidth, className }), 'pointer-events-none opacity-55')} aria-disabled="true">
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : icon}
        <span>{children}</span>
        {!loading && iconRight}
      </span>
    );
  }
  return (
    <Link to={to} className={buttonClasses({ variant, size, fullWidth, className })} {...props}>
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : icon}
      <span>{children}</span>
      {!loading && iconRight}
    </Link>
  );
}
