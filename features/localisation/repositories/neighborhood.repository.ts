import { apiClient } from '@/lib/api/client';
import type { ApiPaginatedResponse, ListQueryParams } from '@/lib/api/api.types';
import type {
  Neighborhood,
  CreateNeighborhoodPayload,
  UpdateNeighborhoodPayload,
} from '../types/neighborhood.types';

const BASE_URL = '/neighborhoods';

export const neighborhoodRepository = {
  async list(
    params?: ListQueryParams
  ): Promise<ApiPaginatedResponse<Neighborhood>> {
    const { data } = await apiClient.get<ApiPaginatedResponse<Neighborhood>>(BASE_URL, {
      params,
    });
    return data;
  },

  async listByCommune(communeId: string): Promise<Neighborhood[]> {
    const { data } = await apiClient.get<ApiPaginatedResponse<Neighborhood>>(BASE_URL, {
      params: { commune_id: communeId, per_page: 100 },
    });
    return data.data;
  },

  async getById(id: string): Promise<Neighborhood> {
    const { data } = await apiClient.get<{ data: Neighborhood }>(`${BASE_URL}/${id}`);
    return data.data;
  },

  async create(payload: CreateNeighborhoodPayload): Promise<Neighborhood> {
    const { data } = await apiClient.post<{ data: Neighborhood }>(BASE_URL, payload);
    return data.data;
  },

  async update(
    id: string,
    payload: UpdateNeighborhoodPayload
  ): Promise<Neighborhood> {
    const { data } = await apiClient.put<{ data: Neighborhood }>(`${BASE_URL}/${id}`, payload);
    return data.data;
  },

  async remove(id: string): Promise<void> {
    await apiClient.delete(`${BASE_URL}/${id}`);
  },
};