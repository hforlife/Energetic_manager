import { apiClient } from '@/lib/api/client';
import type { ApiPaginatedResponse, ListQueryParams } from '@/lib/api/api.types';
import type {
  Incident,
  IncidentWithLabels,
  CreateIncidentPayload,
  UpdateIncidentPayload,
  IncidentSubscriber,
} from '../types/incident.types';

const BASE_URL = '/incidents';

interface IncidentApiItem {
  id: string;
  incident_number: string;
  reporter_type: string | null;
  reporter_first_name: string | null;
  reporter_last_name: string | null;
  reporter_phone: string | null;
  priority: string | null;
  description: string | null;
  reported_at: string | null;
  resolved_at: string | null;
  subscriber_id: string | null;
  subscriber?: {
    subscriber_number?: string | null;
  } | null;
  installation_id: string | null;
  type_id: string;
  type?: {
    code: string;
    name: string;
  } | null;
  status_id: string;
  status?: {
    code: string;
    name: string;
  } | null;
  address_id: string | null;
  reported_by: string | null;
  reported_by_user?: {
    id: string;
    first_name?: string | null;
    last_name?: string | null;
  } | null;
  handled_by: string | null;
  handled_by_user?: {
    id: string;
    first_name?: string | null;
    last_name?: string | null;
  } | null;
  created_at?: string | null;
  updated_at?: string | null;
}

function reporterName(item: IncidentApiItem): string | undefined {
  if (item.reporter_first_name && item.reporter_last_name) {
    return `${item.reporter_first_name} ${item.reporter_last_name}`;
  }
  const user = item.reported_by_user;
  if (user?.first_name || user?.last_name) {
    return `${user.first_name ?? ''} ${user.last_name ?? ''}`.trim();
  }
  return undefined;
}

function mapItem(item: IncidentApiItem): IncidentWithLabels {
  const handledBy = item.handled_by_user;
  return {
    id: item.id,
    incident_number: item.incident_number,
    reporter_type: item.reporter_type,
    reporter_first_name: item.reporter_first_name,
    reporter_last_name: item.reporter_last_name,
    reporter_phone: item.reporter_phone,
    priority: item.priority as Incident['priority'],
    description: item.description,
    reported_at: item.reported_at,
    resolved_at: item.resolved_at,
    subscriber_id: item.subscriber_id,
    installation_id: item.installation_id,
    type_id: item.type_id,
    status_id: item.status_id,
    address_id: item.address_id,
    reported_by: item.reported_by,
    handled_by: item.handled_by,
    created_at: item.created_at,
    updated_at: item.updated_at,
    type_name: item.type?.name,
    status_name: item.status?.name,
    status_code: item.status?.code,
    subscriber_number: item.subscriber?.subscriber_number ?? undefined,
    reporter_name: reporterName(item),
    handled_by_name:
      handledBy?.first_name || handledBy?.last_name
        ? `${handledBy.first_name ?? ''} ${handledBy.last_name ?? ''}`.trim()
        : undefined,
  };
}

export interface CreateIncidentResult {
  incident: IncidentWithLabels;
}

export const incidentRepository = {
  async listSubscribers(): Promise<IncidentSubscriber[]> {
    const { data } = await apiClient.get<ApiPaginatedResponse<{ id: string; subscriber_number: string }>>(
      '/v1/subscribers',
      { params: { per_page: 100 } },
    );
    return data.data.map((subscriber) => ({
      id: subscriber.id,
      number: subscriber.subscriber_number,
    }));
  },

  async list(params?: ListQueryParams): Promise<ApiPaginatedResponse<IncidentWithLabels>> {
    const { data } = await apiClient.get<ApiPaginatedResponse<IncidentApiItem>>(BASE_URL, { params });
    return {
      ...data,
      data: data.data.map(mapItem),
    };
  },

  async listAll(): Promise<IncidentWithLabels[]> {
    const { data } = await apiClient.get<ApiPaginatedResponse<IncidentApiItem>>(BASE_URL, {
      params: { per_page: 100 },
    });
    return data.data.map(mapItem);
  },

  async getById(id: string): Promise<IncidentWithLabels> {
    const { data } = await apiClient.get<{ data: IncidentApiItem }>(`${BASE_URL}/${id}`);
    return mapItem(data.data);
  },

  async create(payload: CreateIncidentPayload): Promise<CreateIncidentResult> {
    const { data } = await apiClient.post<{ data: IncidentApiItem }>(BASE_URL, payload);
    const incident = mapItem(data.data);
    return { incident };
  },

  async update(id: string, payload: UpdateIncidentPayload): Promise<IncidentWithLabels> {
    const { data } = await apiClient.put<{ data: IncidentApiItem }>(`${BASE_URL}/${id}`, payload);
    return mapItem(data.data);
  },

  async remove(id: string): Promise<void> {
    await apiClient.delete(`${BASE_URL}/${id}`);
  },

  async updateStatus(id: string, statusId: string, comment?: string): Promise<IncidentWithLabels> {
    const { data } = await apiClient.post<{ data: IncidentApiItem }>(`${BASE_URL}/${id}/change-status`, {
      status_id: statusId,
      comment: comment ?? null,
    });
    return mapItem(data.data);
  },
};