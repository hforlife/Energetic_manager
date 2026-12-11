import { apiClient } from '@/lib/api/client';
import type { ApiPaginatedResponse, ListQueryParams } from '@/lib/api/api.types';
import type { ReadingWithLabels, CreateMeterReadingPayload } from '../types/meter-reading.types';

const BASE_URL = '/v1/meter-readings';

interface MeterReadingApiItem {
  id: string;
  subscriber_id: string;
  meter_id: string;
  recorded_by: string | null;
  reading_date: string;
  reading_index: number | string;
  source: string;
  observation: string | null;
  created_at?: string | null;
  subscriber?: { subscriber_number: string } | null;
  meter?: { meter_number: string } | null;
}

function mapItem(item: MeterReadingApiItem): ReadingWithLabels {
  return {
    id: item.id,
    subscriber_id: item.subscriber_id,
    meter_id: item.meter_id,
    recorded_by: item.recorded_by,
    reading_date: item.reading_date,
    reading_index: Number(item.reading_index),
    source: item.source,
    observation: item.observation,
    created_at: item.created_at,
    meter_number: item.meter?.meter_number,
    subscriber_number: item.subscriber?.subscriber_number,
  };
}

export const meterReadingRepository = {
  async list(params?: ListQueryParams): Promise<ApiPaginatedResponse<ReadingWithLabels>> {
    const { data } = await apiClient.get<ApiPaginatedResponse<MeterReadingApiItem>>(BASE_URL, { params });
    return {
      ...data,
      data: data.data.map(mapItem),
    };
  },

  async listAll(): Promise<ReadingWithLabels[]> {
    const { data } = await apiClient.get<ApiPaginatedResponse<MeterReadingApiItem>>(BASE_URL, {
      params: { per_page: 100 },
    });
    return data.data.map(mapItem);
  },

  async create(payload: CreateMeterReadingPayload): Promise<ReadingWithLabels> {
    const { data } = await apiClient.post<{ data: MeterReadingApiItem }>(BASE_URL, payload);
    return mapItem(data.data);
  },

  async remove(id: string): Promise<void> {
    await apiClient.delete(`${BASE_URL}/${id}`);
  },
};
