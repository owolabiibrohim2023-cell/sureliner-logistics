import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  description?: string;
  breadcrumbs?: { label: string; href?: string }[];
  align?: 'left' | 'center';
}

export function PageHeader({ eyebrow, title, description, breadcrumbs, align = 'center' }: PageHeaderProps) {
  return (
    <section className="relative overflow-hidden bg-navy text-white">
      <div className="hero-pattern absolute inset-0" />
      <div className="absolute -top-24 -right-24 h-72 w-72 rounded-full bg-gold/10 blur-3xl" />
      <div className="absolute -bottom-20 left-10 h-56 w-56 rounded-full bg-white/5 blur-2xl" />
      <div className="container-page relative py-14 sm:py-18 lg:py-20">
        {breadcrumbs && breadcrumbs.length > 0 && (
          <nav aria-label="Breadcrumb" className={`mb-6 flex flex-wrap items-center gap-2 text-sm text-white/65 ${align === 'center' ? 'justify-center' : ''}`}>
            {breadcrumbs.map((crumb, i) => (
              <span key={crumb.label} className="inline-flex items-center gap-2">
                {i > 0 && <ChevronRight className="h-3.5 w-3.5 text-white/40" />}
                {crumb.href ? (
                  <Link to={crumb.href} className="hover:text-white transition-colors">
                    {crumb.label}
                  </Link>
                ) : (
                  <span className="text-white/90">{crumb.label}</span>
                )}
              </span>
            ))}
          </nav>
        )}
        <div className={align === 'center' ? 'mx-auto max-w-3xl text-center' : 'max-w-3xl'}>
          {eyebrow && (
            <p className="mb-4 text-xs font-semibold tracking-[0.2em] uppercase text-gold">
              {eyebrow}
            </p>
          )}
          <h1 className="text-3xl font-extrabold tracking-tight text-balance sm:text-4xl lg:text-5xl">
            {title}
          </h1>
          {description && (
            <p className={`mt-5 text-base leading-relaxed text-white/75 sm:text-lg ${align === 'center' ? 'mx-auto max-w-2xl' : 'max-w-2xl'}`}>
              {description}
            </p>
          )}
        </div>
      </div>
      <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />
    </section>
  );
}
