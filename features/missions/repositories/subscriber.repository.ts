import { apiClient } from '@/lib/api/client';
import type { SubscriberLite } from '../types/subscriber.types';
import type { ApiCollectionResponse } from '@/lib/api/api.types';

const BASE_URL = '/v1/subscribers';

export const missionSubscriberRepository = {
  async listAll(): Promise<SubscriberLite[]> {
    const { data } = await apiClient.get<ApiCollectionResponse<SubscriberLite>>(BASE_URL);
    return data.data;
  },

  async list(): Promise<ApiCollectionResponse<SubscriberLite>> {
    const { data } = await apiClient.get<ApiCollectionResponse<SubscriberLite>>(BASE_URL);
    return data;
  },
};
