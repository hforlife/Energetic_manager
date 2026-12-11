import { apiClient } from '@/lib/api/client';
import type { ApiPaginatedResponse, ListQueryParams } from '@/lib/api/api.types';
import type {
  IncidentType,
  CreateIncidentTypePayload,
  UpdateIncidentTypePayload,
} from '../types/incident-type.types';

const BASE_URL = '/incident-types';

interface IncidentTypeApiItem {
  id: string;
  code: string;
  name: string;
  active: boolean;
  created_at?: string | null;
  updated_at?: string | null;
}

function mapItem(item: IncidentTypeApiItem): IncidentType {
  return {
    id: item.id,
    code: item.code,
    name: item.name,
    active: item.active,
    created_at: item.created_at,
    updated_at: item.updated_at,
  };
}

export const incidentTypeRepository = {
  async list(params?: ListQueryParams): Promise<ApiPaginatedResponse<IncidentType>> {
    const { data } = await apiClient.get<ApiPaginatedResponse<IncidentTypeApiItem>>(BASE_URL, { params });
    return {
      ...data,
      data: data.data.map(mapItem),
    };
  },

  async listAll(): Promise<IncidentType[]> {
    const { data } = await apiClient.get<ApiPaginatedResponse<IncidentTypeApiItem>>(BASE_URL, {
      params: { per_page: 100 },
    });
    return data.data.map(mapItem);
  },

  async create(payload: CreateIncidentTypePayload): Promise<IncidentType> {
    const { data } = await apiClient.post<{ data: IncidentTypeApiItem }>(BASE_URL, payload);
    return mapItem(data.data);
  },

  async update(id: string, payload: UpdateIncidentTypePayload): Promise<IncidentType> {
    const { data } = await apiClient.put<{ data: IncidentTypeApiItem }>(`${BASE_URL}/${id}`, payload);
    return mapItem(data.data);
  },

  async remove(id: string): Promise<void> {
    await apiClient.delete(`${BASE_URL}/${id}`);
  },
};
