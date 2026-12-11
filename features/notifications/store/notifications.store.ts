import { create } from 'zustand';
import { notificationRepository } from '../repositories';
import type { Notification, CreateNotificationPayload } from '../types/notification.types';
import type { ApiError } from '@/lib/api/client';

interface NotificationsState {
  notifications: Notification[];
  unreadCount: number;
  isLoading: boolean;
  error: ApiError | null;

  fetchNotifications: () => Promise<void>;
  fetchUnreadCount: () => Promise<void>;
  markAsRead: (id: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  createNotification: (payload: CreateNotificationPayload) => Promise<Notification>;
  deleteNotification: (id: string) => Promise<void>;
  clearError: () => void;
}

export const useNotificationsStore = create<NotificationsState>((set) => ({
  notifications: [],
  unreadCount: 0,
  isLoading: false,
  error: null,

  fetchNotifications: async () => {
    set({ isLoading: true, error: null });
    try {
      const notifications = await notificationRepository.listAll();
      const unreadCount = notifications.filter(
        (n) => n.status === 'ENVOYEE' && n.read_at === null,
      ).length;
      set({ notifications, unreadCount, isLoading: false });
    } catch (error) {
      set({ error: error as ApiError, isLoading: false });
    }
  },

  fetchUnreadCount: async () => {
    try {
      const count = await notificationRepository.getUnreadCount();
      set({ unreadCount: count });
    } catch {
      // silent
    }
  },

  markAsRead: async (id) => {
    const updated = await notificationRepository.markAsRead(id);
    set((state) => {
      const notifications = state.notifications.map((n) => (n.id === id ? updated : n));
      return {
        notifications,
        unreadCount: notifications.filter(
          (n) => n.status === 'ENVOYEE' && n.read_at === null,
        ).length,
      };
    });
  },

  markAllAsRead: async () => {
    await notificationRepository.markAllAsRead();
    set((state) => ({
      notifications: state.notifications.map((n) =>
        n.read_at === null && n.status === 'ENVOYEE'
          ? { ...n, read_at: new Date().toISOString() }
          : n
      ),
    }));
    try {
      const count = await notificationRepository.getUnreadCount();
      set({ unreadCount: count });
    } catch {
      set((state) => ({
        unreadCount: state.notifications.filter(
          (n) => n.status === 'ENVOYEE' && n.read_at === null,
        ).length,
      }));
    }
  },

  createNotification: async (payload) => {
    const notif = await notificationRepository.create(payload);
    set((state) => ({
      notifications: [...state.notifications, notif],
      unreadCount: notif.read_at === null ? state.unreadCount + 1 : state.unreadCount,
    }));
    return notif;
  },

  deleteNotification: async (id) => {
    const target = useNotificationsStore.getState().notifications.find((n) => n.id === id);
    const wasUnread =
      !!target && target.status === 'ENVOYEE' && target.read_at === null;
    await notificationRepository.remove(id);
    set((state) => ({
      notifications: state.notifications.filter((n) => n.id !== id),
      unreadCount: wasUnread ? Math.max(0, state.unreadCount - 1) : state.unreadCount,
    }));
  },

  clearError: () => set({ error: null }),
}));