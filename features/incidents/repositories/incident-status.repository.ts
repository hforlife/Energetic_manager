import { apiClient } from '@/lib/api/client';
import type { ApiPaginatedResponse, ListQueryParams } from '@/lib/api/api.types';
import type { IncidentStatus } from '../types/incident-status.types';

const BASE_URL = '/incident-statuses';

export const incidentStatusRepository = {
  async list(params?: ListQueryParams): Promise<ApiPaginatedResponse<IncidentStatus>> {
    const { data } = await apiClient.get<ApiPaginatedResponse<IncidentStatus>>(BASE_URL, { params });
    return data;
  },

  async listAll(): Promise<IncidentStatus[]> {
    const { data } = await apiClient.get<ApiPaginatedResponse<IncidentStatus>>(BASE_URL, {
      params: { per_page: 100 },
    });
    return data.data;
  },
};
