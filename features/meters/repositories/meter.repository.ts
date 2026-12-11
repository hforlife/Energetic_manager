import { apiClient } from '@/lib/api/client';
import type { ApiPaginatedResponse, ListQueryParams } from '@/lib/api/api.types';
import type { MeterWithType, CreateMeterPayload, UpdateMeterPayload } from '../types/meter.types';

const BASE_URL = '/v1/meters';

interface MeterApiItem {
  id: string;
  installation_id: string | null;
  meter_type_id: string;
  meter_number: string;
  reference: string | null;
  brand: string | null;
  model: string | null;
  power: number | string | null;
  caliber: string | null;
  subscribed_current: number | string | null;
  installed_at: string | null;
  removed_at: string | null;
  status: string;
  initial_index: number | string | null;
  created_at?: string | null;
  updated_at?: string | null;
  meter_type?: { name: string } | null;
}

function mapItem(item: MeterApiItem): MeterWithType {
  return {
    id: item.id,
    installation_id: item.installation_id,
    meter_type_id: item.meter_type_id,
    meter_number: item.meter_number,
    reference: item.reference,
    brand: item.brand,
    model: item.model,
    power: item.power != null ? Number(item.power) : null,
    caliber: item.caliber,
    subscribed_current: item.subscribed_current != null ? Number(item.subscribed_current) : null,
    installed_at: item.installed_at,
    removed_at: item.removed_at,
    status: item.status as MeterWithType['status'],
    initial_index: item.initial_index != null ? Number(item.initial_index) : 0,
    created_at: item.created_at,
    updated_at: item.updated_at,
    meter_type_name: item.meter_type?.name,
  };
}

export const meterRepository = {
  async nextMeterNumber(): Promise<string> {
    const { data } = await apiClient.get<{ data: { meter_number: string } }>(`${BASE_URL}/next-meter-number`);
    return data.data.meter_number;
  },

  async list(params?: ListQueryParams): Promise<ApiPaginatedResponse<MeterWithType>> {
    const { data } = await apiClient.get<ApiPaginatedResponse<MeterApiItem>>(BASE_URL, { params });
    return {
      ...data,
      data: data.data.map(mapItem),
    };
  },

  async listAll(): Promise<MeterWithType[]> {
    const { data } = await apiClient.get<ApiPaginatedResponse<MeterApiItem>>(BASE_URL, {
      params: { per_page: 100 },
    });
    return data.data.map(mapItem);
  },

  async getById(id: string): Promise<MeterWithType> {
    const { data } = await apiClient.get<{ data: MeterApiItem }>(`${BASE_URL}/${id}`);
    return mapItem(data.data);
  },

  async create(payload: CreateMeterPayload): Promise<MeterWithType> {
    const { data } = await apiClient.post<{ data: MeterApiItem }>(BASE_URL, payload);
    return mapItem(data.data);
  },

  async update(id: string, payload: UpdateMeterPayload): Promise<MeterWithType> {
    const { data } = await apiClient.put<{ data: MeterApiItem }>(`${BASE_URL}/${id}`, payload);
    return mapItem(data.data);
  },

  async remove(id: string): Promise<void> {
    await apiClient.delete(`${BASE_URL}/${id}`);
  },
};
