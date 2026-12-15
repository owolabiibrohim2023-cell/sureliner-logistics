import {
  LayoutDashboard,
  Package,
  Users,
  CreditCard,
  FileText,
  Bell,
  Boxes,
  BadgeDollarSign,
  FilePenLine,
} from 'lucide-react';
import { DashboardShell, type DashboardNavItem } from './DashboardShell';

const navItems: DashboardNavItem[] = [
  { label: 'Overview', href: '/admin', icon: LayoutDashboard, end: true },
  { label: 'Shipments', href: '/admin/shipments', icon: Package },
  { label: 'Customers', href: '/admin/customers', icon: Users },
  { label: 'Payments', href: '/admin/payments', icon: CreditCard },
  { label: 'Invoices', href: '/admin/invoices', icon: FileText },
  { label: 'Notifications', href: '/admin/notifications', icon: Bell },
  { label: 'Services', href: '/admin/services', icon: Boxes },
  { label: 'Pricing', href: '/admin/pricing', icon: BadgeDollarSign },
  { label: 'Website Content', href: '/admin/content', icon: FilePenLine },
];

export function AdminLayout() {
  return (
    <DashboardShell
      navItems={navItems}
      title="Admin Dashboard"
      subtitle="Manage shipments, customers, and operations"
      portalLabel="Admin Panel"
      notificationsHref="/admin/notifications"
      switchLink={{ href: '/dashboard', label: 'Customer portal' }}
    />
  );
}
