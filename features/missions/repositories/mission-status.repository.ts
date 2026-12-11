import { apiClient } from '@/lib/api/client';
import type { ApiPaginatedResponse, ListQueryParams } from '@/lib/api/api.types';
import type { MissionStatus } from '../types/mission-status.types';

const BASE_URL = '/v1/mission-statuses';

export const missionStatusRepository = {
  async list(params?: ListQueryParams): Promise<ApiPaginatedResponse<MissionStatus>> {
    const { data } = await apiClient.get<ApiPaginatedResponse<MissionStatus>>(BASE_URL, { params });
    return data;
  },

  async listAll(): Promise<MissionStatus[]> {
    const { data } = await apiClient.get<ApiPaginatedResponse<MissionStatus>>(BASE_URL, {
      params: { per_page: 100 },
    });
    return data.data;
  },

  async getById(id: string): Promise<MissionStatus> {
    const { data } = await apiClient.get<{ data: MissionStatus }>(`${BASE_URL}/${id}`);
    return data.data;
  },

  async create(payload: MissionStatus): Promise<MissionStatus> {
    const { data } = await apiClient.post<{ data: MissionStatus }>(BASE_URL, payload);
    return data.data;
  },

  async update(id: string, payload: MissionStatus): Promise<MissionStatus> {
    const { data } = await apiClient.put<{ data: MissionStatus }>(`${BASE_URL}/${id}`, payload);
    return data.data;
  },

  async remove(id: string): Promise<void> {
    await apiClient.delete(`${BASE_URL}/${id}`);
  },
};
