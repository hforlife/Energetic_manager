import { apiClient } from '@/lib/api/client';
import type { ApiPaginatedResponse, ListQueryParams } from '@/lib/api/api.types';
import type { IncidentHistoryWithLabels } from '../types/incident-history.types';

const BASE_URL = '/incident-histories';

interface IncidentHistoryApiItem {
  id: string;
  incident_id: string;
  incident_number: string;
  user_id: string;
  user_name?: string;
  old_status: string | null;
  old_status_label?: string;
  new_status: string;
  new_status_label?: string;
  created_at?: string | null;
  updated_at?: string | null;
}

function mapItem(item: IncidentHistoryApiItem): IncidentHistoryWithLabels {
  return {
    ...item,
    incident_number: item.incident_number,
    user_name: item.user_name,
    old_status_label: item.old_status_label ?? item.old_status ?? undefined,
    new_status_label: item.new_status_label ?? item.new_status ?? undefined,
  };
}

export const incidentHistoryRepository = {
  async list(params?: ListQueryParams): Promise<ApiPaginatedResponse<IncidentHistoryWithLabels>> {
    const { data } = await apiClient.get<ApiPaginatedResponse<IncidentHistoryApiItem>>(BASE_URL, { params });
    return {
      ...data,
      data: data.data.map(mapItem),
    };
  },

  async listAll(): Promise<IncidentHistoryWithLabels[]> {
    const { data } = await apiClient.get<ApiPaginatedResponse<IncidentHistoryApiItem>>(BASE_URL, {
      params: { per_page: 100 },
    });
    return data.data.map(mapItem);
  },
};
