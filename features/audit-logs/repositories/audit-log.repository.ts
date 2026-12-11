import { apiClient } from '@/lib/api/client';
import type { ApiPaginatedResponse, ListQueryParams } from '@/lib/api/api.types';
import type { AuditLogWithLabels } from '../types/audit-log.types';

const BASE_URL = '/v1/audit-logs';

export const auditLogRepository = {
  async list(params?: ListQueryParams): Promise<ApiPaginatedResponse<AuditLogWithLabels>> {
    const { data } = await apiClient.get<ApiPaginatedResponse<AuditLogWithLabels>>(BASE_URL, { params });
    return data;
  },

  async listAll(): Promise<AuditLogWithLabels[]> {
    const { data } = await apiClient.get<ApiPaginatedResponse<AuditLogWithLabels>>(BASE_URL, {
      params: { per_page: 100 },
    });
    return data.data;
  },
};