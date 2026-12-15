import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Menu,
  X,
  LogOut,
  Bell,
  ChevronRight,
  ExternalLink,
} from 'lucide-react';
import { Logo } from '@/components/common/Logo';
import { useAuth } from '@/context/AuthContext';
import { cn } from '@/utils/cn';
import type { LucideIcon } from 'lucide-react';

export interface DashboardNavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  end?: boolean;
  badge?: number;
}

interface DashboardShellProps {
  navItems: DashboardNavItem[];
  title: string;
  subtitle: string;
  portalLabel: string;
  notificationsHref: string;
  switchLink?: { href: string; label: string };
}

export function DashboardShell({ navItems, title, subtitle, portalLabel, notificationsHref, switchLink }: DashboardShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const initials = (user?.fullName || 'U')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();

  return (
    <div className="min-h-screen bg-surface">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 bg-navy/40 backdrop-blur-[1px] lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed top-0 left-0 z-50 flex h-full w-[280px] flex-col border-r border-white/10 bg-navy text-white transition-transform duration-200 lg:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex h-[72px] items-center justify-between border-b border-white/10 px-5">
          <Link to="/" className="shrink-0" onClick={() => setSidebarOpen(false)}>
            <Logo variant="light" size="sm" />
          </Link>
          <button
            onClick={() => setSidebarOpen(false)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-white/70 hover:bg-white/10 hover:text-white lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-5 py-5">
          <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-gold/90">{portalLabel}</p>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 pb-4" aria-label="Dashboard navigation">
          <ul className="space-y-1">
            {navItems.map((item) => (
              <li key={item.href}>
                <NavLink
                  to={item.href}
                  end={item.end}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-white/10 text-white'
                        : 'text-white/68 hover:bg-white/5 hover:text-white',
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      <item.icon className={cn('h-[18px] w-[18px] shrink-0', isActive ? 'text-gold' : 'text-white/55')} />
                      <span className="flex-1">{item.label}</span>
                      {typeof item.badge === 'number' && item.badge > 0 && (
                        <span className="inline-flex min-w-[20px] items-center justify-center rounded-full bg-gold px-1.5 py-0.5 text-[10px] font-bold text-navy">
                          {item.badge}
                        </span>
                      )}
                    </>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="border-t border-white/10 p-4">
          <Link
            to="/"
            className="mb-2 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-white/65 hover:bg-white/5 hover:text-white"
            onClick={() => setSidebarOpen(false)}
          >
            <ExternalLink className="h-[18px] w-[18px]" />
            Back to website
          </Link>
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-white/65 hover:bg-white/5 hover:text-white"
          >
            <LogOut className="h-[18px] w-[18px]" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="lg:pl-[280px]">
        {/* Top bar */}
        <header className="sticky top-0 z-30 border-b border-line bg-white/90 backdrop-blur-md">
          <div className="flex h-[72px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setSidebarOpen(true)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-line text-ink hover:bg-slate-50 lg:hidden"
                aria-label="Open sidebar"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="hidden sm:block">
                <p className="text-sm font-semibold text-ink">{title}</p>
                <p className="text-xs text-muted">{subtitle}</p>
              </div>
              <div className="sm:hidden">
                <p className="text-sm font-semibold text-ink">{portalLabel}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {switchLink && (
                <Link
                  to={switchLink.href}
                  className="hidden rounded-lg border border-line px-3 py-2 text-xs font-semibold text-muted hover:bg-slate-50 hover:text-ink md:inline-flex"
                >
                  {switchLink.label}
                </Link>
              )}
              <Link
                to={notificationsHref}
                className="relative inline-flex h-10 w-10 items-center justify-center rounded-lg border border-line text-muted hover:bg-slate-50 hover:text-ink"
                aria-label="Notifications"
              >
                <Bell className="h-[18px] w-[18px]" />
              </Link>
              <div className="flex items-center gap-3 rounded-xl border border-line bg-surface px-2 py-1.5 pr-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-navy text-xs font-bold text-gold">
                  {initials}
                </div>
                <div className="hidden min-w-0 md:block">
                  <p className="max-w-[140px] truncate text-sm font-medium text-ink">{user?.fullName}</p>
                  <p className="text-[11px] text-muted capitalize">{user?.role}</p>
                </div>
              </div>
            </div>
          </div>
        </header>

        <main className="p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
