import { apiClient } from '@/lib/api/client';
import type { ApiPaginatedResponse, ListQueryParams } from '@/lib/api/api.types';
import type { SubscriberWithAddresses, CreateSubscriberPayload, UpdateSubscriberPayload } from '../types/subscriber.types';

const BASE_URL = '/v1/subscribers';

export const subscriberRepository = {
  async nextSubscriberNumber(): Promise<string> {
    const { data } = await apiClient.get<{ data: { subscriber_number: string } }>(
      `${BASE_URL}/next-subscriber-number`
    );
    return data.data.subscriber_number;
  },

  async list(params?: ListQueryParams): Promise<ApiPaginatedResponse<SubscriberWithAddresses>> {
    const { data } = await apiClient.get<ApiPaginatedResponse<SubscriberWithAddresses>>(BASE_URL, { params });
    return data;
  },

  async listAll(): Promise<SubscriberWithAddresses[]> {
    const { data } = await apiClient.get<ApiPaginatedResponse<SubscriberWithAddresses>>(BASE_URL, {
      params: { per_page: 100 },
    });
    return data.data;
  },

  async getById(id: string): Promise<SubscriberWithAddresses> {
    const { data } = await apiClient.get<{ data: SubscriberWithAddresses }>(`${BASE_URL}/${id}`);
    return data.data;
  },

  async create(payload: CreateSubscriberPayload): Promise<SubscriberWithAddresses> {
    const { data } = await apiClient.post<{ data: SubscriberWithAddresses }>(BASE_URL, payload);
    return data.data;
  },

  async update(id: string, payload: UpdateSubscriberPayload): Promise<SubscriberWithAddresses> {
    const { data } = await apiClient.put<{ data: SubscriberWithAddresses }>(`${BASE_URL}/${id}`, payload);
    return data.data;
  },

  async remove(id: string): Promise<void> {
    await apiClient.delete(`${BASE_URL}/${id}`);
  },

  async attachAddress(
    subscriberId: string,
    addressId: string,
  ): Promise<SubscriberWithAddresses> {
    const { data } = await apiClient.post<{ data: SubscriberWithAddresses }>(
      `${BASE_URL}/${subscriberId}/addresses`,
      { address_id: addressId, is_primary: true },
    );
    return data.data;
  },

};