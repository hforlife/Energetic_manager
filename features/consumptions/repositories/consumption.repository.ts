import { apiClient } from '@/lib/api/client';
import type { ApiPaginatedResponse, ListQueryParams } from '@/lib/api/api.types';
import type { ConsumptionWithLabels } from '../types/consumption.types';

const BASE_URL = '/v1/consumptions';

interface ConsumptionApiItem {
  id: string;
  subscriber_id: string;
  meter_id: string;
  period_start: string;
  period_end: string;
  previous_index: number | string;
  current_index: number | string;
  consumption_kwh: number | string;
  created_at?: string | null;
  updated_at?: string | null;
  subscriber?: {
    subscriber_number?: string | null;
    full_name?: string | null;
    customer_type?: string | null;
  } | null;
  meter?: {
    meter_number?: string | null;
  } | null;
}

function mapItem(item: ConsumptionApiItem): ConsumptionWithLabels {
  return {
    id: item.id,
    subscriber_id: item.subscriber_id,
    meter_id: item.meter_id,
    period_start: item.period_start,
    period_end: item.period_end,
    previous_index: Number(item.previous_index),
    current_index: Number(item.current_index),
    consumption_kwh: Number(item.consumption_kwh),
    created_at: item.created_at,
    updated_at: item.updated_at,
    subscriber_number: item.subscriber?.subscriber_number ?? undefined,
    subscriber_name: item.subscriber?.full_name ?? undefined,
    customer_type: item.subscriber?.customer_type ?? undefined,
    meter_number: item.meter?.meter_number ?? undefined,
  };
}

export const consumptionRepository = {
  async list(params?: ListQueryParams): Promise<ApiPaginatedResponse<ConsumptionWithLabels>> {
    const { data } = await apiClient.get<ApiPaginatedResponse<ConsumptionApiItem>>(BASE_URL, { params });
    return {
      ...data,
      data: data.data.map(mapItem),
    };
  },

  async listAll(): Promise<ConsumptionWithLabels[]> {
    const { data } = await apiClient.get<ApiPaginatedResponse<ConsumptionApiItem>>(BASE_URL, {
      params: { per_page: 100 },
    });
    return data.data.map(mapItem);
  },
};