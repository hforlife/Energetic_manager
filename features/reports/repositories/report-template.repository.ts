import { apiClient } from '@/lib/api/client';
import type { ApiPaginatedResponse, ListQueryParams } from '@/lib/api/api.types';
import type {
  ReportTemplate,
  CreateReportTemplatePayload,
  UpdateReportTemplatePayload,
} from '../types/report-template.types';

const BASE_URL = '/v1/report-templates';

export const reportTemplateRepository = {
  async list(params?: ListQueryParams): Promise<ApiPaginatedResponse<ReportTemplate>> {
    const { data } = await apiClient.get<ApiPaginatedResponse<ReportTemplate>>(BASE_URL, { params });
    return data;
  },

  async listAll(): Promise<ReportTemplate[]> {
    const { data } = await apiClient.get<ApiPaginatedResponse<ReportTemplate>>(BASE_URL, {
      params: { per_page: 100 },
    });
    return data.data;
  },

  async getById(id: string): Promise<ReportTemplate> {
    const { data } = await apiClient.get<{ data: ReportTemplate }>(`${BASE_URL}/${id}`);
    return data.data;
  },

  async create(payload: CreateReportTemplatePayload): Promise<ReportTemplate> {
    const { data } = await apiClient.post<{ data: ReportTemplate }>(BASE_URL, payload);
    return data.data;
  },

  async update(id: string, payload: UpdateReportTemplatePayload): Promise<ReportTemplate> {
    const { data } = await apiClient.put<{ data: ReportTemplate }>(`${BASE_URL}/${id}`, payload);
    return data.data;
  },

  async remove(id: string): Promise<void> {
    await apiClient.delete(`${BASE_URL}/${id}`);
  },
};
