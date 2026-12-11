import { apiClient } from '@/lib/api/client';
import type { ApiPaginatedResponse, ListQueryParams } from '@/lib/api/api.types';
import type { InstallationAddressLite } from '../types/installation.types';
import type { Address } from '@/features/localisation/types/address.types';

export const installationAddressRepository = {
  async listAll(): Promise<InstallationAddressLite[]> {
    const { data } = await apiClient.get<ApiPaginatedResponse<Address>>('/addresses', {
      params: { per_page: 100 },
    });
    return data.data.map((address) => ({
      id: address.id,
      line: address.address_line,
    }));
  },

  async list(params?: ListQueryParams): Promise<ApiPaginatedResponse<InstallationAddressLite>> {
    const { data } = await apiClient.get<ApiPaginatedResponse<Address>>('/addresses', { params });
    return {
      ...data,
      data: data.data.map((address) => ({
        id: address.id,
        line: address.address_line,
      })),
    };
  },
};