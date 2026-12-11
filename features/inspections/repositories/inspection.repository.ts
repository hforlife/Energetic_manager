import { apiClient } from '@/lib/api/client';
import type { ApiPaginatedResponse, ListQueryParams } from '@/lib/api/api.types';
import type {
  InspectionWithLabels,
  CreateInspectionPayload,
  UpdateInspectionPayload,
} from '../types/inspection.types';
import type { CreateInspectionItemPayload } from '../types/inspection-item.types';

const BASE_URL = '/v1/inspections';

interface InspectionApiItem {
  id: string;
  mission_id: string;
  installation_id: string | null;
  meter_id: string | null;
  performed_by: string | null;
  result_id: string | null;
  general_condition: string | null;
  compliant: boolean | null;
  location_status: string | null;
  description: string | null;
  observations: string | null;
  inspection_date: string | null;
  inspection_time: string | null;
  digital_signature: string | null;
  inspection_number: string;
  mission_number?: string;
  installation_number?: string;
  meter_number?: string;
  performer_name?: string;
  result_code?: string;
  result_name?: string;
  items: InspectionItemApiItem[];
  incident_ids: string[];
  item_count: number;
  incident_count: number;
  created_at?: string | null;
  updated_at?: string | null;
}

interface InspectionItemApiItem {
  id: string;
  inspection_id: string;
  code: string | null;
  label: string;
  result: string | null;
  observation: string | null;
}

function mapItem(item: InspectionApiItem): InspectionWithLabels {
  return {
    ...item,
    id: item.id,
    mission_id: item.mission_id,
    installation_id: item.installation_id,
    meter_id: item.meter_id,
    performed_by: item.performed_by,
    result_id: item.result_id,
    general_condition: item.general_condition,
    compliant: item.compliant,
    location_status: item.location_status,
    description: item.description,
    observations: item.observations,
    inspection_date: item.inspection_date,
    inspection_time: item.inspection_time,
    digital_signature: item.digital_signature,
    inspection_number: item.inspection_number,
    mission_number: item.mission_number,
    installation_number: item.installation_number,
    meter_number: item.meter_number,
    performer_name: item.performer_name,
    result_code: item.result_code,
    result_name: item.result_name,
    items: item.items.map((i) => ({
      id: i.id,
      inspection_id: i.inspection_id,
      code: i.code,
      label: i.label,
      result: i.result,
      observation: i.observation,
    })),
    incident_ids: item.incident_ids,
    item_count: item.item_count,
    incident_count: item.incident_count,
    created_at: item.created_at,
    updated_at: item.updated_at,
  };
}

export interface InspectionReferences {
  missions: { id: string; mission_number: string }[];
  installations: { id: string; installation_number: string }[];
  meters: { id: string; meter_number: string }[];
  incidents: { id: string; incident_number: string; description?: string | null }[];
  performers: { id: string; first_name: string; last_name: string; role: string }[];
}

export const inspectionRepository = {
  async nextInspectionNumber(): Promise<string> {
    const { data } = await apiClient.get<{ data: { inspection_number: string } }>(
      `${BASE_URL}/next-inspection-number`
    );
    return data.data.inspection_number;
  },

  async listReferences(): Promise<InspectionReferences> {
    const { data } = await apiClient.get<InspectionReferences>(`${BASE_URL}/references`);
    return data;
  },

  async list(params?: ListQueryParams): Promise<ApiPaginatedResponse<InspectionWithLabels>> {
    const { data } = await apiClient.get<ApiPaginatedResponse<InspectionApiItem>>(BASE_URL, { params });
    return {
      ...data,
      data: data.data.map(mapItem),
    };
  },

  async listAll(): Promise<InspectionWithLabels[]> {
    const { data } = await apiClient.get<ApiPaginatedResponse<InspectionApiItem>>(BASE_URL, {
      params: { per_page: 100 },
    });
    return data.data.map(mapItem);
  },

  async getById(id: string): Promise<InspectionWithLabels> {
    const { data } = await apiClient.get<{ data: InspectionApiItem }>(`${BASE_URL}/${id}`);
    return mapItem(data.data);
  },

  async create(
    payload: CreateInspectionPayload,
    items: CreateInspectionItemPayload[] = [],
    incidentIds: string[] = []
  ): Promise<InspectionWithLabels> {
    const { data } = await apiClient.post<{ data: InspectionApiItem }>(BASE_URL, { ...payload, items, incidentIds });
    return mapItem(data.data);
  },

  async update(
    id: string,
    payload: UpdateInspectionPayload,
    items?: CreateInspectionItemPayload[],
    incidentIds?: string[]
  ): Promise<InspectionWithLabels> {
    const { data } = await apiClient.put<{ data: InspectionApiItem }>(`${BASE_URL}/${id}`, { ...payload, items, incidentIds });
    return mapItem(data.data);
  },

  async remove(id: string): Promise<void> {
    await apiClient.delete(`${BASE_URL}/${id}`);
  },
};
