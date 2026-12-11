import { apiClient } from '@/lib/api/client';
import type { ApiPaginatedResponse, ListQueryParams } from '@/lib/api/api.types';
import type { ComplaintStatus } from '../types/index';

const BASE_URL = '/complaint-statuses';

export const complaintStatusRepository = {
  async list(params?: ListQueryParams): Promise<ApiPaginatedResponse<ComplaintStatus>> {
    const { data } = await apiClient.get<ApiPaginatedResponse<ComplaintStatus>>(BASE_URL, { params });
    return data;
  },

  async listAll(): Promise<ComplaintStatus[]> {
    const { data } = await apiClient.get<ApiPaginatedResponse<ComplaintStatus>>(BASE_URL, { params: { per_page: 100 } });
    return data.data;
  },

  async getById(id: string): Promise<ComplaintStatus> {
    const { data } = await apiClient.get<{ data: ComplaintStatus }>(`${BASE_URL}/${id}`);
    return data.data;
  },

  async create(payload: ComplaintStatus): Promise<ComplaintStatus> {
    const { data } = await apiClient.post<{ data: ComplaintStatus }>(BASE_URL, payload);
    return data.data;
  },

  async update(id: string, payload: ComplaintStatus): Promise<ComplaintStatus> {
    const { data } = await apiClient.put<{ data: ComplaintStatus }>(`${BASE_URL}/${id}`, payload);
    return data.data;
  },

  async remove(id: string): Promise<void> {
    await apiClient.delete(`${BASE_URL}/${id}`);
  },
};
