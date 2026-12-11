import { apiClient } from '@/lib/api/client';
import type { ApiPaginatedResponse, ListQueryParams } from '@/lib/api/api.types';
import type { StatisticWithLabel } from '../types/consumption-statistic.types';

const BASE_URL = '/v1/consumption-statistics';

interface ConsumptionStatisticApiItem {
  id: string;
  consumption_id: string | null;
  period_type: string;
  average_kwh: number | string | null;
  minimum_kwh: number | string | null;
  maximum_kwh: number | string | null;
  variation_percent: number | string | null;
  calculated_at: string;
}

function mapItem(item: ConsumptionStatisticApiItem): StatisticWithLabel {
  return {
    id: item.id,
    consumption_id: item.consumption_id,
    period_type: item.period_type as StatisticWithLabel['period_type'],
    average_kwh: item.average_kwh != null ? Number(item.average_kwh) : null,
    minimum_kwh: item.minimum_kwh != null ? Number(item.minimum_kwh) : null,
    maximum_kwh: item.maximum_kwh != null ? Number(item.maximum_kwh) : null,
    variation_percent: item.variation_percent != null ? Number(item.variation_percent) : null,
    calculated_at: item.calculated_at,
  };
}

export const consumptionStatisticRepository = {
  async list(params?: ListQueryParams): Promise<ApiPaginatedResponse<StatisticWithLabel>> {
    const { data } = await apiClient.get<ApiPaginatedResponse<ConsumptionStatisticApiItem>>(BASE_URL, { params });
    return {
      ...data,
      data: data.data.map(mapItem),
    };
  },

  async listAll(): Promise<StatisticWithLabel[]> {
    const { data } = await apiClient.get<ApiPaginatedResponse<ConsumptionStatisticApiItem>>(BASE_URL, {
      params: { per_page: 100 },
    });
    return data.data.map(mapItem);
  },
};