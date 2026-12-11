import { apiClient } from '@/lib/api/client';
import type { ApiPaginatedResponse, ListQueryParams } from '@/lib/api/api.types';
import type { InspectionResult } from '../types/inspection-result.types';

const BASE_URL = '/v1/inspection-results';

export const inspectionResultRepository = {
  async list(params?: ListQueryParams): Promise<ApiPaginatedResponse<InspectionResult>> {
    const { data } = await apiClient.get<ApiPaginatedResponse<InspectionResult>>(BASE_URL, { params });
    return data;
  },

  async listAll(): Promise<InspectionResult[]> {
    const { data } = await apiClient.get<ApiPaginatedResponse<InspectionResult>>(BASE_URL, {
      params: { per_page: 100 },
    });
    return data.data;
  },
};
