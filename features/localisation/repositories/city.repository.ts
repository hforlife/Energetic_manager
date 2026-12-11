import { apiClient } from '@/lib/api/client';
import type { ApiPaginatedResponse, ListQueryParams } from '@/lib/api/api.types';
import type { City, CreateCityPayload, UpdateCityPayload } from '../types/city.types';

const BASE_URL = '/cities';

export const cityRepository = {
  async list(params?: ListQueryParams): Promise<ApiPaginatedResponse<City>> {
    const { data } = await apiClient.get<ApiPaginatedResponse<City>>(BASE_URL, { params });
    return data;
  },

  async listByRegion(regionId: string): Promise<City[]> {
    const { data } = await apiClient.get<ApiPaginatedResponse<City>>(BASE_URL, {
      params: { region_id: regionId, per_page: 100 },
    });
    return data.data;
  },

  async getById(id: string): Promise<City> {
    const { data } = await apiClient.get<{ data: City }>(`${BASE_URL}/${id}`);
    return data.data;
  },

  async create(payload: CreateCityPayload): Promise<City> {
    const { data } = await apiClient.post<{ data: City }>(BASE_URL, payload);
    return data.data;
  },

  async update(id: string, payload: UpdateCityPayload): Promise<City> {
    const { data } = await apiClient.put<{ data: City }>(`${BASE_URL}/${id}`, payload);
    return data.data;
  },

  async remove(id: string): Promise<void> {
    await apiClient.delete(`${BASE_URL}/${id}`);
  },
};