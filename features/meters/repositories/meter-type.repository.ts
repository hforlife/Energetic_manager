import { apiClient } from '@/lib/api/client';
import type { ApiPaginatedResponse, ListQueryParams } from '@/lib/api/api.types';
import type { MeterType, CreateMeterTypePayload, UpdateMeterTypePayload } from '../types/meter-type.types';

const BASE_URL = '/v1/meter-types';

export const meterTypeRepository = {
  async list(params?: ListQueryParams): Promise<ApiPaginatedResponse<MeterType>> {
    const { data } = await apiClient.get<ApiPaginatedResponse<MeterType>>(BASE_URL, { params });
    return data;
  },

  async listAll(): Promise<MeterType[]> {
    const { data } = await apiClient.get<ApiPaginatedResponse<MeterType>>(BASE_URL, {
      params: { per_page: 100 },
    });
    return data.data;
  },

  async getById(id: string): Promise<MeterType> {
    const { data } = await apiClient.get<{ data: MeterType }>(`${BASE_URL}/${id}`);
    return data.data;
  },

  async create(payload: CreateMeterTypePayload): Promise<MeterType> {
    const { data } = await apiClient.post<{ data: MeterType }>(BASE_URL, payload);
    return data.data;
  },

  async update(id: string, payload: UpdateMeterTypePayload): Promise<MeterType> {
    const { data } = await apiClient.put<{ data: MeterType }>(`${BASE_URL}/${id}`, payload);
    return data.data;
  },

  async remove(id: string): Promise<void> {
    await apiClient.delete(`${BASE_URL}/${id}`);
  },
};
