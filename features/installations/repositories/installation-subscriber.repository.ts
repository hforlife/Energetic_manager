import { apiClient } from '@/lib/api/client';
import type { ApiPaginatedResponse, ListQueryParams } from '@/lib/api/api.types';
import type { InstallationSubscriberLite } from '../types/installation.types';
import type { SubscriberWithAddresses } from '@/features/subscribers/types/subscriber.types';

export const installationSubscriberRepository = {
  async listAll(): Promise<InstallationSubscriberLite[]> {
    const { data } = await apiClient.get<ApiPaginatedResponse<SubscriberWithAddresses>>('/v1/subscribers', {
      params: { per_page: 100 },
    });
    return data.data.map((subscriber) => ({
      id: subscriber.id,
      number: subscriber.subscriber_number,
      name: `${subscriber.first_name} ${subscriber.last_name}`.trim(),
    }));
  },

  async list(params?: ListQueryParams): Promise<ApiPaginatedResponse<InstallationSubscriberLite>> {
    const { data } = await apiClient.get<ApiPaginatedResponse<SubscriberWithAddresses>>('/v1/subscribers', { params });
    return {
      ...data,
      data: data.data.map((subscriber) => ({
        id: subscriber.id,
        number: subscriber.subscriber_number,
        name: `${subscriber.first_name} ${subscriber.last_name}`.trim(),
      })),
    };
  },
};