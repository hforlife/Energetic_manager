import { apiClient } from '@/lib/api/client';
import type { ApiPaginatedResponse, ListQueryParams } from '@/lib/api/api.types';
import type { ComplaintWithLabels, CreateComplaintPayload, UpdateComplaintPayload } from '../types/index';

const BASE_URL = '/complaints';

export const complaintRepository = {
  async list(params?: ListQueryParams): Promise<ApiPaginatedResponse<ComplaintWithLabels>> {
    const { data } = await apiClient.get<ApiPaginatedResponse<ComplaintWithLabels>>(BASE_URL, { params });
    return data;
  },

  async listAll(): Promise<ComplaintWithLabels[]> {
    const { data } = await apiClient.get<ApiPaginatedResponse<ComplaintWithLabels>>(BASE_URL, { params: { per_page: 100 } });
    return data.data;
  },

  async getById(id: string): Promise<ComplaintWithLabels> {
    const { data } = await apiClient.get<{ data: ComplaintWithLabels }>(`${BASE_URL}/${id}`);
    return data.data;
  },

  async create(payload: CreateComplaintPayload): Promise<ComplaintWithLabels> {
    const { data } = await apiClient.post<{ data: ComplaintWithLabels }>(BASE_URL, payload);
    return data.data;
  },

  async update(id: string, payload: UpdateComplaintPayload): Promise<ComplaintWithLabels> {
    const { data } = await apiClient.put<{ data: ComplaintWithLabels }>(`${BASE_URL}/${id}`, payload);
    return data.data;
  },

  async remove(id: string): Promise<void> {
    await apiClient.delete(`${BASE_URL}/${id}`);
  },

  async changeStatus(id: string, statusId: string): Promise<ComplaintWithLabels> {
    const { data } = await apiClient.post<{ data: ComplaintWithLabels }>(`${BASE_URL}/${id}/change-status`, { status_id: statusId });
    return data.data;
  },

  async nextComplaintNumber(): Promise<string> {
    const { data } = await apiClient.get<{ data: { complaint_number: string } }>(
      `${BASE_URL}/next-complaint-number`
    );
    return data.data.complaint_number;
  },
};
