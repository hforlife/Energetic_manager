import { apiClient } from '@/lib/api/client';
import type { ApiPaginatedResponse, ListQueryParams } from '@/lib/api/api.types';
import type { SubscriberLite } from '../types/index';

const BASE_URL = '/subscribers';

export const complaintSubscriberRepository = {
  async list(params?: ListQueryParams): Promise<ApiPaginatedResponse<SubscriberLite>> {
    const { data } = await apiClient.get<ApiPaginatedResponse<SubscriberLite>>(BASE_URL, { params });
    return data;
  },

  async listAll(): Promise<SubscriberLite[]> {
    const { data } = await apiClient.get<ApiPaginatedResponse<SubscriberLite>>(BASE_URL, {
      params: { per_page: 100 },
    });
    return data.data;
  },
};
