import { apiClient } from '@/lib/api/client';
import type { ApiPaginatedResponse, ListQueryParams } from '@/lib/api/api.types';
import type { Region, CreateRegionPayload, UpdateRegionPayload } from '../types/region.types';

const BASE_URL = '/regions';

export const regionRepository = {
  async list(params?: ListQueryParams): Promise<ApiPaginatedResponse<Region>> {
    const { data } = await apiClient.get<ApiPaginatedResponse<Region>>(BASE_URL, { params });
    return data;
  },

  async listAll(): Promise<Region[]> {
    const { data } = await apiClient.get<ApiPaginatedResponse<Region>>(BASE_URL, {
      params: { per_page: 100 },
    });
    return data.data;
  },

  async getById(id: string): Promise<Region> {
    const { data } = await apiClient.get<{ data: Region }>(`${BASE_URL}/${id}`);
    return data.data;
  },

  async create(payload: CreateRegionPayload): Promise<Region> {
    const { data } = await apiClient.post<{ data: Region }>(BASE_URL, payload);
    return data.data;
  },

  async update(id: string, payload: UpdateRegionPayload): Promise<Region> {
    const { data } = await apiClient.put<{ data: Region }>(`${BASE_URL}/${id}`, payload);
    return data.data;
  },

  async remove(id: string): Promise<void> {
    await apiClient.delete(`${BASE_URL}/${id}`);
  },
};