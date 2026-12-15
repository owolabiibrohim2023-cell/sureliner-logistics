import { cn } from '@/utils/cn';

interface LogoProps {
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
  className?: string;
}

const sizes = {
  sm: { mark: 34, name: 'text-[1.05rem]', tag: 'text-[0.5rem]', gap: 'gap-2.5' },
  md: { mark: 42, name: 'text-[1.35rem]', tag: 'text-[0.56rem]', gap: 'gap-3' },
  lg: { mark: 52, name: 'text-[1.75rem]', tag: 'text-[0.64rem]', gap: 'gap-3.5' },
};

export function Logo({ variant = 'dark', size = 'md', showWordmark = true, className }: LogoProps) {
  const s = sizes[size];
  const nameColor = variant === 'light' ? 'text-white' : 'text-[#09243D]';
  const tagColor = variant === 'light' ? 'text-[#7DD4D3]' : 'text-[#079C9A]';

  return (
    <div className={cn('inline-flex select-none items-center', s.gap, className)} aria-label="Sureliner Logistics">
      <LogoMark size={s.mark} variant={variant === 'light' ? 'light' : 'default'} />
      {showWordmark && (
        <div className="leading-none">
          <div className={cn('font-extrabold tracking-[0.04em] uppercase', s.name, nameColor)}>
            Sureliner
          </div>
          <div className={cn('mt-1.5 font-semibold tracking-[0.34em] uppercase', s.tag, tagColor)}>
            Logistics
          </div>
        </div>
      )}
    </div>
  );
}

export function LogoMark({
  size = 42,
  className,
  variant = 'default',
}: {
  size?: number;
  className?: string;
  variant?: 'default' | 'light' | 'mono-white';
}) {
  const navy = variant === 'mono-white' ? '#FFFFFF' : '#09243D';
  const navyDark = variant === 'mono-white' ? '#FFFFFF' : '#062038';
  const teal = variant === 'mono-white' ? '#FFFFFF' : '#079C9A';
  const tealLight = variant === 'mono-white' ? '#FFFFFF' : '#14B8B6';
  const bg = variant === 'light' ? '#0D2F4D' : navy;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('shrink-0', className)}
      role="img"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="sl-teal" x1="28" y1="16" x2="54" y2="48" gradientUnits="userSpaceOnUse">
          <stop stopColor={tealLight} />
          <stop offset="1" stopColor={teal} />
        </linearGradient>
        <linearGradient id="sl-navy" x1="10" y1="12" x2="46" y2="52" gradientUnits="userSpaceOnUse">
          <stop stopColor={bg} />
          <stop offset="1" stopColor={navyDark} />
        </linearGradient>
      </defs>

      {/* Shield / arrow body */}
      <path
        d="M12 14 H35.5 L50 32 L35.5 50 H12 V14 Z"
        fill="url(#sl-navy)"
      />
      {/* subtle inner edge */}
      <path
        d="M13.5 15.5 H34.8 L47.8 32 L34.8 48.5 H13.5 V15.5 Z"
        stroke="#FFFFFF"
        strokeOpacity={variant === 'mono-white' ? '0.35' : '0.1'}
        strokeWidth="1"
      />
      {/* teal forward stripe */}
      <path
        d="M30 14 H37.5 L52 32 L37.5 50 H30 L44.5 32 Z"
        fill="url(#sl-teal)"
      />
      {/* cutout to create layered arrow feel */}
      <path
        d="M22.5 14 H29.5 L44 32 L29.5 50 H22.5 L37 32 Z"
        fill={variant === 'mono-white' ? '#FFFFFF' : '#0B3557'}
        fillOpacity={variant === 'mono-white' ? '0.18' : '0.55'}
      />
      {/* forward notch highlight */}
      <path
        d="M37 24 L44.5 32 L37 40"
        stroke="#FFFFFF"
        strokeOpacity={variant === 'mono-white' ? '0.5' : '0.22'}
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* top highlight */}
      <path
        d="M12 14 H35.5 L42 23 H12 V14 Z"
        fill="#FFFFFF"
        fillOpacity={variant === 'mono-white' ? '0.08' : '0.04'}
      />
    </svg>
  );
}

export function LogoWordmark({
  variant = 'dark',
  className,
}: {
  variant?: 'light' | 'dark';
  className?: string;
}) {
  const nameColor = variant === 'light' ? 'text-white' : 'text-[#09243D]';
  const tagColor = variant === 'light' ? 'text-[#7DD4D3]' : 'text-[#079C9A]';
  return (
    <div className={cn('leading-none', className)}>
      <div className={cn('text-2xl font-extrabold tracking-[0.04em] uppercase', nameColor)}>Sureliner</div>
      <div className={cn('mt-1.5 text-[0.62rem] font-semibold tracking-[0.34em] uppercase', tagColor)}>Logistics</div>
    </div>
  );
}
