import {
  LayoutDashboard,
  PackagePlus,
  Package,
  LocateFixed,
  CreditCard,
  FileText,
  Bell,
  UserRound,
  Settings,
} from 'lucide-react';
import { DashboardShell, type DashboardNavItem } from './DashboardShell';
import { useAuth } from '@/context/AuthContext';

export function DashboardLayout() {
  const { isAdmin } = useAuth();

  const navItems: DashboardNavItem[] = [
    { label: 'Overview', href: '/dashboard', icon: LayoutDashboard, end: true },
    { label: 'Book Shipment', href: '/dashboard/book', icon: PackagePlus },
    { label: 'My Shipments', href: '/dashboard/shipments', icon: Package },
    { label: 'Track Shipment', href: '/dashboard/track', icon: LocateFixed },
    { label: 'Payments', href: '/dashboard/payments', icon: CreditCard },
    { label: 'Invoices', href: '/dashboard/invoices', icon: FileText },
    { label: 'Notifications', href: '/dashboard/notifications', icon: Bell },
    { label: 'Profile', href: '/dashboard/profile', icon: UserRound },
    { label: 'Settings', href: '/dashboard/settings', icon: Settings },
  ];

  return (
    <DashboardShell
      navItems={navItems}
      title="Customer Dashboard"
      subtitle="Manage your shipments and account"
      portalLabel="Customer Portal"
      notificationsHref="/dashboard/notifications"
      switchLink={isAdmin ? { href: '/admin', label: 'Admin panel' } : undefined}
    />
  );
}
