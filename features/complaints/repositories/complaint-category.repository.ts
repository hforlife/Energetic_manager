import { apiClient } from '@/lib/api/client';
import type { ApiPaginatedResponse, ListQueryParams } from '@/lib/api/api.types';
import type { ComplaintCategory, CreateComplaintCategoryPayload, UpdateComplaintCategoryPayload } from '../types/index';

const BASE_URL = '/complaint-categories';

export const complaintCategoryRepository = {
  async list(params?: ListQueryParams): Promise<ApiPaginatedResponse<ComplaintCategory>> {
    const { data } = await apiClient.get<ApiPaginatedResponse<ComplaintCategory>>(BASE_URL, { params });
    return data;
  },

  async listAll(): Promise<ComplaintCategory[]> {
    const { data } = await apiClient.get<ApiPaginatedResponse<ComplaintCategory>>(BASE_URL, { params: { per_page: 100 } });
    return data.data;
  },

  async create(payload: CreateComplaintCategoryPayload): Promise<ComplaintCategory> {
    const { data } = await apiClient.post<{ data: ComplaintCategory }>(BASE_URL, payload);
    return data.data;
  },

  async update(id: string, payload: UpdateComplaintCategoryPayload): Promise<ComplaintCategory> {
    const { data } = await apiClient.put<{ data: ComplaintCategory }>(`${BASE_URL}/${id}`, payload);
    return data.data;
  },

  async remove(id: string): Promise<void> {
    await apiClient.delete(`${BASE_URL}/${id}`);
  },
};
