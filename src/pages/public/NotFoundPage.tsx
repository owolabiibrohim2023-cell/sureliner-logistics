import { PackageX } from 'lucide-react';
import { LinkButton } from '@/components/common/Button';

export function NotFoundPage() {
  return (
    <div className="page-enter flex min-h-[60vh] items-center bg-surface">
      <div className="container-page py-16">
        <div className="mx-auto max-w-lg text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-navy/5 text-navy">
            <PackageX className="h-8 w-8" />
          </div>
          <p className="mt-6 text-sm font-semibold tracking-[0.2em] uppercase text-gold">404</p>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">Page not found</h1>
          <p className="mt-4 text-base leading-relaxed text-muted">
            The page you're looking for doesn't exist or may have been moved.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <LinkButton to="/" variant="primary">Go to Homepage</LinkButton>
            <LinkButton to="/track" variant="outline">Track a Shipment</LinkButton>
          </div>
        </div>
      </div>
    </div>
  );
}
