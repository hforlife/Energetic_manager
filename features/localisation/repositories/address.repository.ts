import { apiClient } from '@/lib/api/client';
import type { ApiPaginatedResponse, ListQueryParams } from '@/lib/api/api.types';
import type { Address, CreateAddressPayload, UpdateAddressPayload } from '../types/address.types';

const BASE_URL = '/addresses';

export const addressRepository = {
  async list(params?: ListQueryParams): Promise<ApiPaginatedResponse<Address>> {
    const { data } = await apiClient.get<ApiPaginatedResponse<Address>>(BASE_URL, { params });
    return data;
  },

  async getById(id: string): Promise<Address> {
    const { data } = await apiClient.get<{ data: Address }>(`${BASE_URL}/${id}`);
    return data.data;
  },

  async create(payload: CreateAddressPayload): Promise<Address> {
    const { data } = await apiClient.post<{ data: Address }>(BASE_URL, payload);
    return data.data;
  },

  async update(id: string, payload: UpdateAddressPayload): Promise<Address> {
    const { data } = await apiClient.put<{ data: Address }>(`${BASE_URL}/${id}`, payload);
    return data.data;
  },

  async remove(id: string): Promise<void> {
    await apiClient.delete(`${BASE_URL}/${id}`);
  },
};