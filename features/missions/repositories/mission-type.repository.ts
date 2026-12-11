import { apiClient } from '@/lib/api/client';
import type { ApiPaginatedResponse, ListQueryParams } from '@/lib/api/api.types';
import type {
  MissionType,
  CreateMissionTypePayload,
  UpdateMissionTypePayload,
} from '../types/mission-type.types';

const BASE_URL = '/v1/mission-types';

export const missionTypeRepository = {
  async list(params?: ListQueryParams): Promise<ApiPaginatedResponse<MissionType>> {
    const { data } = await apiClient.get<ApiPaginatedResponse<MissionType>>(BASE_URL, { params });
    return data;
  },

  async listAll(): Promise<MissionType[]> {
    const { data } = await apiClient.get<ApiPaginatedResponse<MissionType>>(BASE_URL, {
      params: { per_page: 100 },
    });
    return data.data;
  },

  async getById(id: string): Promise<MissionType> {
    const { data } = await apiClient.get<{ data: MissionType }>(`${BASE_URL}/${id}`);
    return data.data;
  },

  async create(payload: CreateMissionTypePayload): Promise<MissionType> {
    const { data } = await apiClient.post<{ data: MissionType }>(BASE_URL, payload);
    return data.data;
  },

  async update(id: string, payload: UpdateMissionTypePayload): Promise<MissionType> {
    const { data } = await apiClient.put<{ data: MissionType }>(`${BASE_URL}/${id}`, payload);
    return data.data;
  },

  async remove(id: string): Promise<void> {
    await apiClient.delete(`${BASE_URL}/${id}`);
  },
};
