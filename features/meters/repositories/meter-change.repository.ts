import { apiClient } from '@/lib/api/client';
import type { ApiPaginatedResponse, ListQueryParams } from '@/lib/api/api.types';
import type { ChangeWithLabels, CreateMeterChangePayload } from '../types/meter-change.types';

const BASE_URL = '/v1/meter-changes';

interface MeterChangeApiItem {
  id: string;
  old_meter_id: string | null;
  new_meter_id: string;
  installation_id: string | null;
  performed_by: string | null;
  old_index: number | string | null;
  new_index: number | string;
  reason: string | null;
  validation_status: string;
  change_date: string;
  validated_at: string | null;
  old_meter?: { meter_number: string } | null;
  new_meter?: { meter_number: string } | null;
}

function mapItem(item: MeterChangeApiItem): ChangeWithLabels {
  return {
    id: item.id,
    old_meter_id: item.old_meter_id,
    new_meter_id: item.new_meter_id,
    installation_id: item.installation_id,
    performed_by: item.performed_by,
    old_index: item.old_index != null ? Number(item.old_index) : null,
    new_index: Number(item.new_index),
    reason: item.reason,
    validation_status: item.validation_status as ChangeWithLabels['validation_status'],
    change_date: item.change_date,
    validated_at: item.validated_at,
    old_meter_number: item.old_meter?.meter_number,
    new_meter_number: item.new_meter?.meter_number,
  };
}

export const meterChangeRepository = {
  async list(params?: ListQueryParams): Promise<ApiPaginatedResponse<ChangeWithLabels>> {
    const { data } = await apiClient.get<ApiPaginatedResponse<MeterChangeApiItem>>(BASE_URL, { params });
    return {
      ...data,
      data: data.data.map(mapItem),
    };
  },

  async listAll(): Promise<ChangeWithLabels[]> {
    const { data } = await apiClient.get<ApiPaginatedResponse<MeterChangeApiItem>>(BASE_URL, {
      params: { per_page: 100 },
    });
    return data.data.map(mapItem);
  },

  async create(payload: CreateMeterChangePayload): Promise<ChangeWithLabels> {
    const { data } = await apiClient.post<{ data: MeterChangeApiItem }>(BASE_URL, payload);
    return mapItem(data.data);
  },

  async remove(id: string): Promise<void> {
    await apiClient.delete(`${BASE_URL}/${id}`);
  },
};