import { apiClient } from '@/lib/api/client';
import type { ApiPaginatedResponse, ListQueryParams } from '@/lib/api/api.types';
import type { Notification, CreateNotificationPayload } from '../types/notification.types';

const BASE_URL = '/v1/notifications';

export interface IncidentAlertInput {
  title?: string;
  message?: string;
  subscriber_id?: string | null;
}

export const notificationRepository = {
  async list(params?: ListQueryParams): Promise<ApiPaginatedResponse<Notification>> {
    const { data } = await apiClient.get<ApiPaginatedResponse<Notification>>(BASE_URL, { params });
    return data;
  },

  async listAll(): Promise<Notification[]> {
    const { data } = await apiClient.get<ApiPaginatedResponse<Notification>>(BASE_URL, {
      params: { per_page: 100 },
    });
    return data.data;
  },

  async getUnreadCount(): Promise<number> {
    const notifications = await this.listAll();
    return notifications.filter(
      (n) => n.status === 'ENVOYEE' && n.read_at === null,
    ).length;
  },

  async markAsRead(id: string): Promise<Notification> {
    const { data } = await apiClient.patch<{ data: Notification }>(`${BASE_URL}/${id}/read`);
    return data.data;
  },

  async markAllAsRead(): Promise<void> {
    await apiClient.patch(`${BASE_URL}/read-all`);
  },

  async create(payload: CreateNotificationPayload): Promise<Notification> {
    const { data } = await apiClient.post<{ data: Notification }>(BASE_URL, payload);
    return data.data;
  },

  async createIncidentAlert(input: IncidentAlertInput = {}): Promise<Notification[]> {
    const notification = await this.create({
      title: input.title ?? 'Incident signalé',
      message: input.message ?? 'Un incident vient d\'être signalé. Intervention requise.',
      subscriber_id: input.subscriber_id ?? null,
      channel: 'IN_APP',
    });
    return [notification];
  },

  async remove(id: string): Promise<void> {
    await apiClient.delete(`${BASE_URL}/${id}`);
  },
};
