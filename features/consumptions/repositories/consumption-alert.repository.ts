import { apiClient } from '@/lib/api/client';
import type { ApiPaginatedResponse, ListQueryParams } from '@/lib/api/api.types';
import type { ConsumptionAlert } from '../types/consumption-alert.types';

const BASE_URL = '/v1/consumption-alerts';

interface ConsumptionAlertApiItem {
  id: string;
  consumption_id: string | null;
  alert_type: string;
  threshold_value: number | string | null;
  actual_value: number | string | null;
  status: string;
  message: string | null;
  created_at?: string | null;
}

function mapItem(item: ConsumptionAlertApiItem): ConsumptionAlert {
  return {
    id: item.id,
    consumption_id: item.consumption_id,
    alert_type: item.alert_type,
    threshold_value: item.threshold_value != null ? Number(item.threshold_value) : null,
    actual_value: item.actual_value != null ? Number(item.actual_value) : null,
    status: item.status as ConsumptionAlert['status'],
    message: item.message,
    created_at: item.created_at,
  };
}

export const consumptionAlertRepository = {
  async list(params?: ListQueryParams): Promise<ApiPaginatedResponse<ConsumptionAlert>> {
    const { data } = await apiClient.get<ApiPaginatedResponse<ConsumptionAlertApiItem>>(BASE_URL, { params });
    return {
      ...data,
      data: data.data.map(mapItem),
    };
  },

  async listAll(): Promise<ConsumptionAlert[]> {
    const { data } = await apiClient.get<ApiPaginatedResponse<ConsumptionAlertApiItem>>(BASE_URL, {
      params: { per_page: 100 },
    });
    return data.data.map(mapItem);
  },
};