import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, ChevronRight, LogOut, LayoutDashboard, UserRound, Package } from 'lucide-react';
import { Logo } from '@/components/common/Logo';
import { Button, LinkButton } from '@/components/common/Button';
import { useAuth } from '@/context/AuthContext';
import { navLinks, siteConfig } from '@/config/site';
import { cn } from '@/utils/cn';

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { isAuthenticated, user, isAdmin, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLogout = async () => {
    await logout();
    setMobileOpen(false);
    navigate('/');
  };

  const dashboardHref = isAdmin ? '/admin' : '/dashboard';

  return (
    <header
      className={cn(
        'sticky top-0 z-50 border-b transition-all duration-200',
        scrolled
          ? 'border-white/10 bg-navy/96 shadow-lg shadow-navy/10 backdrop-blur-md'
          : 'border-white/10 bg-navy',
      )}
    >
      <div className="container-page">
        <div className="flex h-[72px] items-center justify-between gap-4 lg:h-[80px]">
          <Link to="/" className="relative z-10 shrink-0" aria-label={`${siteConfig.name} home`}>
            <Logo variant="light" size="md" />
          </Link>

          {/* Desktop nav */}
          <nav className="hidden items-center gap-1 xl:flex" aria-label="Primary navigation">
            {navLinks.map((link) => (
              <NavLink
                key={link.href}
                to={link.href}
                className={({ isActive }) =>
                  cn(
                    'rounded-md px-3 py-2 text-sm font-medium transition-colors',
                    isActive
                      ? 'text-white'
                      : 'text-white/72 hover:text-white hover:bg-white/5',
                  )
                }
              >
                {({ isActive }) => (
                  <span className="relative">
                    {link.label}
                    {isActive && <span className="absolute -bottom-[7px] left-0 h-0.5 w-full rounded-full bg-teal" />}
                  </span>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Desktop actions */}
          <div className="hidden items-center gap-3 xl:flex">
            {isAuthenticated ? (
              <>
                <Link
                  to={dashboardHref}
                  className="inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium text-white/80 transition-colors hover:bg-white/5 hover:text-white"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  Dashboard
                </Link>
                <button
                  onClick={handleLogout}
                  className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-white/70 transition-colors hover:bg-white/5 hover:text-white"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </button>
              </>
            ) : (
              <Link
                to="/login"
                className="rounded-lg px-4 py-2 text-sm font-semibold text-white/85 transition-colors hover:bg-white/5 hover:text-white"
              >
                Login
              </Link>
            )}
            <LinkButton to="/book" variant="primary" size="md" icon={<Package className="h-4 w-4" />}>
              Book Shipment
            </LinkButton>
          </div>

          {/* Mobile toggle */}
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-white hover:bg-white/10 xl:hidden"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav"
            onClick={() => setMobileOpen((v) => !v)}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="border-t border-white/10 bg-navy xl:hidden" id="mobile-nav">
          <div className="container-page py-4">
            <nav className="flex flex-col" aria-label="Mobile navigation">
              {navLinks.map((link) => (
                <NavLink
                  key={link.href}
                  to={link.href}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center justify-between rounded-lg px-3 py-3 text-sm font-medium transition-colors',
                      isActive ? 'bg-white/5 text-white' : 'text-white/75 hover:bg-white/5 hover:text-white',
                    )
                  }
                >
                  <span>{link.label}</span>
                  <ChevronRight className="h-4 w-4 opacity-40" />
                </NavLink>
              ))}
            </nav>

            <div className="mt-4 border-t border-white/10 pt-4">
              {isAuthenticated ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-3 rounded-xl bg-white/5 px-4 py-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-teal/20 text-sm font-bold text-teal-light">
                      {user?.fullName?.split(' ').map((p) => p[0]).slice(0, 2).join('')}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-white">{user?.fullName}</p>
                      <p className="truncate text-xs text-white/55">{user?.email}</p>
                    </div>
                  </div>
                  <LinkButton to={dashboardHref} variant="outline" fullWidth className="border-white/20 text-white hover:bg-white/5 hover:text-white" icon={<LayoutDashboard className="h-4 w-4" />}>
                    Go to Dashboard
                  </LinkButton>
                  {isAdmin && (
                    <LinkButton to="/admin" variant="outline" fullWidth className="border-white/20 text-white hover:bg-white/5 hover:text-white" icon={<UserRound className="h-4 w-4" />}>
                      Admin Panel
                    </LinkButton>
                  )}
                  <Button
                    variant="ghost"
                    fullWidth
                    onClick={handleLogout}
                    className="text-white/80 hover:bg-white/5 hover:text-white justify-center"
                    icon={<LogOut className="h-4 w-4" />}
                  >
                    Logout
                  </Button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  <LinkButton to="/login" variant="outline" fullWidth className="border-white/20 text-white hover:bg-white/5 hover:text-white">
                    Login
                  </LinkButton>
                  <LinkButton to="/book" variant="primary" fullWidth icon={<Package className="h-4 w-4" />}>
                    Book Shipment
                  </LinkButton>
                </div>
              )}
              {isAuthenticated && (
                <div className="mt-3">
                  <LinkButton to="/book" variant="primary" fullWidth icon={<Package className="h-4 w-4" />}>
                    Book Shipment
                  </LinkButton>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
