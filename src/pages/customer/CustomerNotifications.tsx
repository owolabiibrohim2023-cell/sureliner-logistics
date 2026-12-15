import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck, Package, CreditCard, Info, UserRound } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { getNotificationsByUser, markNotificationRead, markAllNotificationsRead } from '@/services/shipmentService';
import { EmptyState } from '@/components/common/EmptyState';
import { formatRelativeTime } from '@/utils/format';
import { cn } from '@/utils/cn';

const typeIcons = {
  shipment: Package,
  payment: CreditCard,
  system: Info,
  account: UserRound,
} as const;

export function CustomerNotifications() {
  const { user } = useAuth();
  const [tick, setTick] = useState(0);
  const notifications = useMemo(() => (user ? getNotificationsByUser(user.uid) : []), [user, tick]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleMarkRead = (id: string) => {
    markNotificationRead(id);
    setTick((t) => t + 1);
  };

  const handleMarkAll = () => {
    if (!user) return;
    markAllNotificationsRead(user.uid);
    setTick((t) => t + 1);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-[0.18em] uppercase text-gold">Notifications</p>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">Notifications</h1>
          <p className="mt-1 text-sm text-muted">Stay updated on your shipments and account activity.</p>
        </div>
        {unreadCount > 0 && (
          <button
            onClick={handleMarkAll}
            className="inline-flex items-center gap-2 rounded-lg border border-line bg-white px-4 py-2.5 text-sm font-semibold text-navy hover:bg-slate-50"
          >
            <CheckCheck className="h-4 w-4" />
            Mark all as read
          </button>
        )}
      </div>

      <div className="rounded-2xl border border-line bg-white">
        {notifications.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={<Bell className="h-6 w-6" />}
              title="No notifications"
              description="You're all caught up. Notifications about your shipments and payments will appear here."
            />
          </div>
        ) : (
          <div className="divide-y divide-line">
            {notifications.map((n) => {
              const Icon = typeIcons[n.type] || Info;
              return (
                <div key={n.id} className={cn('flex gap-4 p-5 sm:p-6', !n.read && 'bg-gold-50/30')}>
                  <div className={cn('mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl', !n.read ? 'bg-gold/10 text-gold-dark' : 'bg-slate-100 text-slate-500')}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className={cn('text-sm', !n.read ? 'font-semibold text-ink' : 'font-medium text-ink')}>
                          {n.title}
                          {!n.read && <span className="ml-2 inline-block h-2 w-2 rounded-full bg-gold align-middle" />}
                        </p>
                        <p className="mt-1 text-sm leading-relaxed text-muted">{n.message}</p>
                        <div className="mt-2 flex items-center gap-3 text-xs text-slate-400">
                          <span>{formatRelativeTime(n.createdAt)}</span>
                          {n.link && (
                            <Link to={n.link} className="font-medium text-navy hover:text-gold-dark">
                              View
                            </Link>
                          )}
                        </div>
                      </div>
                      {!n.read && (
                        <button
                          onClick={() => handleMarkRead(n.id)}
                          className="shrink-0 text-xs font-medium text-muted hover:text-ink"
                        >
                          Mark read
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
