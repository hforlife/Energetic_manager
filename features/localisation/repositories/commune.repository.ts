import { apiClient } from '@/lib/api/client';
import type { ApiPaginatedResponse, ListQueryParams } from '@/lib/api/api.types';
import type {
  Commune,
  CreateCommunePayload,
  UpdateCommunePayload,
} from '../types/commune.types';

const BASE_URL = '/communes';

export const communeRepository = {
  async list(params?: ListQueryParams): Promise<ApiPaginatedResponse<Commune>> {
    const { data } = await apiClient.get<ApiPaginatedResponse<Commune>>(BASE_URL, { params });
    return data;
  },

  async listByCity(cityId: string): Promise<Commune[]> {
    const { data } = await apiClient.get<ApiPaginatedResponse<Commune>>(BASE_URL, {
      params: { city_id: cityId, per_page: 100 },
    });
    return data.data;
  },

  async getById(id: string): Promise<Commune> {
    const { data } = await apiClient.get<{ data: Commune }>(`${BASE_URL}/${id}`);
    return data.data;
  },

  async create(payload: CreateCommunePayload): Promise<Commune> {
    const { data } = await apiClient.post<{ data: Commune }>(BASE_URL, payload);
    return data.data;
  },

  async update(id: string, payload: UpdateCommunePayload): Promise<Commune> {
    const { data } = await apiClient.put<{ data: Commune }>(`${BASE_URL}/${id}`, payload);
    return data.data;
  },

  async remove(id: string): Promise<void> {
    await apiClient.delete(`${BASE_URL}/${id}`);
  },
};