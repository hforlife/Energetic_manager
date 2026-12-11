import { apiClient } from '@/lib/api/client';
import type { ApiPaginatedResponse, ListQueryParams } from '@/lib/api/api.types';
import type {
  ReportWithLabels,
  ReportStatus,
  CreateReportPayload,
  UpdateReportPayload,
} from '../types/report.types';

const BASE_URL = '/v1/reports';

export interface ReportReferences {
  missions: { id: string; mission_number: string }[];
  users: { id: string; first_name: string; last_name: string; role: string }[];
}

export const reportRepository = {
  async nextReportNumber(): Promise<string> {
    const { data } = await apiClient.get<{ data: { report_number: string } }>(
      `${BASE_URL}/next-report-number`
    );
    return data.data.report_number;
  },

  async listReferences(): Promise<ReportReferences> {
    const { data } = await apiClient.get<ReportReferences>(`${BASE_URL}/references`);
    return data;
  },

  async list(params?: ListQueryParams): Promise<ApiPaginatedResponse<ReportWithLabels>> {
    const { data } = await apiClient.get<ApiPaginatedResponse<ReportWithLabels>>(BASE_URL, { params });
    return data;
  },

  async listAll(): Promise<ReportWithLabels[]> {
    const { data } = await apiClient.get<ApiPaginatedResponse<ReportWithLabels>>(BASE_URL, {
      params: { per_page: 100 },
    });
    return data.data;
  },

  async getById(id: string): Promise<ReportWithLabels> {
    const { data } = await apiClient.get<{ data: ReportWithLabels }>(`${BASE_URL}/${id}`);
    return data.data;
  },

  async create(payload: CreateReportPayload): Promise<ReportWithLabels> {
    const { data } = await apiClient.post<{ data: ReportWithLabels }>(BASE_URL, payload);
    return data.data;
  },

  async update(id: string, payload: UpdateReportPayload): Promise<ReportWithLabels> {
    const { data } = await apiClient.put<{ data: ReportWithLabels }>(`${BASE_URL}/${id}`, payload);
    return data.data;
  },

  async remove(id: string): Promise<void> {
    await apiClient.delete(`${BASE_URL}/${id}`);
  },

  async updateStatus(id: string, status: ReportStatus): Promise<ReportWithLabels> {
    const { data } = await apiClient.patch<{ data: ReportWithLabels }>(`${BASE_URL}/${id}/status`, { status });
    return data.data;
  },
};
