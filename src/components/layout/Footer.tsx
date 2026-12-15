import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, ArrowUpRight, Clock } from 'lucide-react';
import { Logo } from '@/components/common/Logo';
import { siteConfig } from '@/config/site';

const companyLinks = [
  { label: 'Home', href: '/' },
  { label: 'About Us', href: '/about' },
  { label: 'Services', href: '/services' },
  { label: 'How It Works', href: '/how-it-works' },
  { label: 'Contact Us', href: '/contact' },
];

const serviceLinks = [
  { label: 'International Shipping', href: '/services' },
  { label: 'Import & Export', href: '/import-export' },
  { label: 'Express & Cargo Delivery', href: '/services' },
  { label: 'Doorstep Delivery', href: '/services' },
  { label: 'Track Shipment', href: '/track-shipment' },
];

const supportLinks = [
  { label: 'Book Shipment', href: '/book' },
  { label: 'Pay Now', href: '/pay' },
  { label: 'Track Shipment', href: '/track-shipment' },
  { label: 'Customer Portal', href: '/login' },
  { label: 'FAQs', href: '/faq' },
];

export function Footer() {
  return (
    <footer className="bg-navy text-white">
      <div className="container-page py-14 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
          {/* Brand */}
          <div className="lg:col-span-4">
            <Logo variant="light" size="md" />
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/68">
              {siteConfig.description}
            </p>
            <p className="mt-4 text-sm font-semibold tracking-wide text-teal-light">
              {siteConfig.slogan}
            </p>
            <div className="mt-6 flex items-center gap-3">
              <a
                href={siteConfig.mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-4 py-2.5 text-sm font-medium text-white/85 transition-colors hover:bg-white/5 hover:text-white"
              >
                <MapPin className="h-4 w-4 text-teal-light" />
                View on Google Maps
              </a>
            </div>
          </div>

          {/* Company */}
          <div className="lg:col-span-2">
            <h3 className="text-sm font-semibold tracking-wide text-white">Company</h3>
            <ul className="mt-4 space-y-3">
              {companyLinks.map((link) => (
                <li key={link.href + link.label}>
                  <Link to={link.href} className="text-sm text-white/65 transition-colors hover:text-white">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services / Support */}
          <div className="lg:col-span-2">
            <h3 className="text-sm font-semibold tracking-wide text-white">Services</h3>
            <ul className="mt-4 space-y-3">
              {serviceLinks.map((link) => (
                <li key={link.href + link.label}>
                  <Link to={link.href} className="text-sm text-white/65 transition-colors hover:text-white">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="lg:col-span-4">
            <h3 className="text-sm font-semibold tracking-wide text-white">Contact & Support</h3>
            <ul className="mt-4 space-y-4">
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-teal-light" />
                <span className="text-sm leading-relaxed text-white/68">{siteConfig.address.full}</span>
              </li>
              <li className="flex items-start gap-3">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-teal-light" />
                <a href={`tel:${siteConfig.phoneTel}`} className="text-sm text-white/68 transition-colors hover:text-white">
                  {siteConfig.phone}
                </a>
              </li>
              <li className="flex items-start gap-3">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-teal-light" />
                <a href={`mailto:${siteConfig.email}`} className="text-sm text-white/68 transition-colors hover:text-white">
                  {siteConfig.email}
                </a>
              </li>
              <li className="flex items-start gap-3">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-teal-light" />
                <div className="text-sm text-white/68">
                  <p>{siteConfig.businessHours[0].day}: {siteConfig.businessHours[0].hours}</p>
                  <p className="mt-1">{siteConfig.businessHours[1].day}: {siteConfig.businessHours[1].hours}</p>
                  <p className="mt-2 text-xs text-white/45">Hours may vary. Please call to confirm.</p>
                </div>
              </li>
            </ul>

            <div className="mt-6">
              <h4 className="text-xs font-semibold tracking-wider text-white/80 uppercase">Quick Links</h4>
              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
                {supportLinks.map((link) => (
                  <Link key={link.href + link.label} to={link.href} className="text-xs text-white/55 hover:text-white transition-colors">
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-page flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-white/45">
            © {new Date().getFullYear()} {siteConfig.name}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link to="/privacy" className="text-xs text-white/45 transition-colors hover:text-white/80">
              Privacy Policy
            </Link>
            <Link to="/terms" className="text-xs text-white/45 transition-colors hover:text-white/80">
              Terms &amp; Conditions
            </Link>
            <a
              href={siteConfig.mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs text-white/45 transition-colors hover:text-white/80"
            >
              Google Maps
              <ArrowUpRight className="h-3 w-3" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
