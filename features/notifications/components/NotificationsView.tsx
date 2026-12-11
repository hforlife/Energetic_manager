'use client';

import * as React from 'react';
import { FiBell, FiCheck, FiTrash2, FiMail, FiSmartphone, FiSend, FiMonitor } from 'react-icons/fi';
import { Button } from '@/components/ui/button';
import { useNotificationsStore } from '../store/notifications.store';
import { useAuthStore, hasModulePermission } from '@/features/auth/store/auth.store';
import type { Notification, NotificationChannel, NotificationStatus } from '../types/notification.types';
import { formatDateTime } from '@/lib/utils/format';

const channelConfig: Record<NotificationChannel, { icon: typeof FiMail; label: string }> = {
  EMAIL: { icon: FiMail, label: 'Email' },
  SMS: { icon: FiSmartphone, label: 'SMS' },
  PUSH: { icon: FiSend, label: 'Push' },
  IN_APP: { icon: FiMonitor, label: 'Application' },
};

const statusConfig: Record<NotificationStatus, { label: string; className: string }> = {
  'EN ATTENTE': { label: 'En attente', className: 'bg-status-warning-bg text-status-warning-fg' },
  'ENVOYEE': { label: 'Envoyée', className: 'bg-status-success-bg text-status-success-fg' },
  'ECHEC': { label: 'Échec', className: 'bg-status-urgent-bg text-status-urgent-fg' },
  'LUE': { label: 'Lue', className: 'bg-status-neutral-bg text-status-neutral-fg' },
};

export function NotificationsView() {
  const currentUser = useAuthStore((s) => s.currentUser);
  const notifications = useNotificationsStore((s) => s.notifications);
  const unreadCount = useNotificationsStore((s) => s.unreadCount);
  const isLoading = useNotificationsStore((s) => s.isLoading);
  const fetchNotifications = useNotificationsStore((s) => s.fetchNotifications);
  const markAsRead = useNotificationsStore((s) => s.markAsRead);
  const markAllAsRead = useNotificationsStore((s) => s.markAllAsRead);
  const deleteNotification = useNotificationsStore((s) => s.deleteNotification);

  const canDelete = hasModulePermission(currentUser, 'notifications', 'delete');

  React.useEffect(() => {
    if (notifications.length === 0) fetchNotifications();
  }, [notifications.length, fetchNotifications]);

  const handleMarkAsRead = (id: string) => {
    markAsRead(id).catch(() => {});
  };
  const handleMarkAllAsRead = () => {
    markAllAsRead().catch(() => {});
  };
  const handleDelete = (id: string) => {
    deleteNotification(id).catch(() => {});
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl shrink-0 bg-secondary/10 text-secondary">
          <FiBell className="h-5 w-5" />
        </div>
        <div className="flex-1">
          <h1 className="text-xl font-semibold text-foreground">Notifications</h1>
          <p className="text-sm text-muted-foreground">
            {unreadCount > 0 ? `${unreadCount} notification${unreadCount > 1 ? 's' : ''} non lue${unreadCount > 1 ? 's' : ''}` : 'Toutes les notifications sont lues'}
          </p>
        </div>
        {unreadCount > 0 && (
          <Button variant="outline" size="sm" onClick={handleMarkAllAsRead}>
            <FiCheck className="h-4 w-4" />
            Tout marquer comme lu
          </Button>
        )}
      </div>

      {isLoading && (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="glass-card h-24 animate-pulse bg-muted/50" />
          ))}
        </div>
      )}

      {!isLoading && notifications.length === 0 && (
        <div className="glass-card flex flex-col items-center justify-center py-10 text-center">
          <FiBell className="h-10 w-10 text-muted-foreground/40 mb-3" />
          <p className="text-sm text-muted-foreground">Aucune notification</p>
        </div>
      )}

      {!isLoading && notifications.length > 0 && (
        <div className="space-y-3">
          {notifications.map((notif) => (
            <NotificationItem
              key={notif.id}
              notification={notif}
              onMarkAsRead={handleMarkAsRead}
              onDelete={handleDelete}
              canDelete={canDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function NotificationItem({
  notification,
  onMarkAsRead,
  onDelete,
  canDelete,
}: {
  notification: Notification;
  onMarkAsRead: (id: string) => void;
  onDelete: (id: string) => void;
  canDelete: boolean;
}) {
  const isUnread =
    notification.status === 'ENVOYEE' && notification.read_at === null;
  const channel = channelConfig[notification.channel] ?? channelConfig.IN_APP;
  const status = statusConfig[notification.status] ?? statusConfig['EN ATTENTE'];
  const ChannelIcon = channel.icon;

  return (
    <div className={`glass-card flex items-start gap-4 ${isUnread ? 'border-l-2 border-l-secondary' : ''}`}>
      <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
        isUnread ? 'bg-secondary/15 text-secondary' : 'bg-muted text-muted-foreground'
      }`}>
        <ChannelIcon className="h-5 w-5" />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <p className={`text-sm font-semibold text-foreground ${isUnread ? '' : 'font-medium'}`}>
            {notification.title}
          </p>
          <span className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold ${status.className}`}>
            {status.label}
          </span>
        </div>
        <p className="text-sm text-muted-foreground line-clamp-2">{notification.message}</p>
        <p className="text-xs text-muted-foreground/60 mt-1.5">
          {notification.created_at ? formatDateTime(notification.created_at) : '—'}
          {notification.subscriber_id ? (
            <span> · Abonné {notification.subscriber_id}</span>
          ) : null}
        </p>
      </div>

      <div className="flex gap-1 shrink-0">
        {isUnread && notification.status === 'ENVOYEE' && (
          <button
            onClick={() => onMarkAsRead(notification.id)}
            className="p-1.5 rounded-lg hover:bg-secondary/10 text-muted-foreground hover:text-secondary transition-colors"
            title="Marquer comme lu"
          >
            <FiCheck className="h-4 w-4" />
          </button>
        )}
        {isUnread && canDelete && (
          <button
            onClick={() => onDelete(notification.id)}
            className="p-1.5 rounded-lg hover:bg-status-urgent-bg text-muted-foreground hover:text-status-urgent-fg transition-colors"
            title="Supprimer"
          >
            <FiTrash2 className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
}
