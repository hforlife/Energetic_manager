import { apiClient } from '@/lib/api/client';
import type { ApiPaginatedResponse, ListQueryParams } from '@/lib/api/api.types';
import type {
  Mission,
  MissionWithLabels,
  CreateMissionPayload,
  UpdateMissionPayload,
} from '../types/mission.types';
import type { HistoryWithLabels } from '../types/mission-history.types';

const BASE_URL = '/v1/missions';

interface MissionApiItem {
  id: string;
  mission_number: string;
  type_id: string;
  status_id: string;
  supervisor_id: string | null;
  subscriber_id: string | null;
  complaint_id: string | null;
  incident_id: string | null;
  address_id: string | null;
  priority: string;
  scheduled_date: string | null;
  scheduled_time: string | null;
  objective: string | null;
  description: string | null;
  type?: {
    code: string;
    name: string;
  } | null;
  status?: {
    code: string;
    name: string;
  } | null;
  subscriber?: {
    subscriber_number?: string | null;
    full_name?: string | null;
    phone?: string | null;
    email?: string | null;
  } | null;
  address?: {
    address_line?: string | null;
  } | null;
  mission_type_name?: string;
  status_name?: string;
  status_code?: string;
  supervisor_name?: string;
  subscriber_number?: string;
  started_at?: string | null;
  completed_at?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
}

function mapItem(item: MissionApiItem): MissionWithLabels {
  return {
    ...item,
    priority: item.priority as Mission['priority'],
    mission_type_name: item.mission_type_name ?? item.type?.name,
    status_name: item.status_name ?? item.status?.name,
    status_code: item.status_code ?? item.status?.code,
    supervisor_name: item.supervisor_name,
    subscriber_number: item.subscriber_number ?? item.subscriber?.subscriber_number ?? undefined,
    subscriber_name: item.subscriber?.full_name ?? undefined,
    subscriber_phone: item.subscriber?.phone ?? undefined,
    subscriber_email: item.subscriber?.email ?? undefined,
    address_line: item.address?.address_line ?? undefined,
    started_at: item.started_at,
    completed_at: item.completed_at,
    created_at: item.created_at,
    updated_at: item.updated_at,
  };
}

export interface StatusChangeResult {
  mission: MissionWithLabels;
  history: HistoryWithLabels;
}

export const missionRepository = {
  async nextMissionNumber(): Promise<string> {
    const { data } = await apiClient.get<{ data: { mission_number: string } }>(
      `${BASE_URL}/next-mission-number`
    );
    return data.data.mission_number;
  },

  async list(params?: ListQueryParams): Promise<ApiPaginatedResponse<MissionWithLabels>> {
    const { data } = await apiClient.get<ApiPaginatedResponse<MissionApiItem>>(BASE_URL, { params });
    return {
      ...data,
      data: data.data.map(mapItem),
    };
  },

  async listAll(): Promise<MissionWithLabels[]> {
    const { data } = await apiClient.get<ApiPaginatedResponse<MissionApiItem>>(BASE_URL, {
      params: { per_page: 100 },
    });
    return data.data.map(mapItem);
  },

  async getById(id: string): Promise<MissionWithLabels> {
    const { data } = await apiClient.get<{ data: MissionApiItem }>(`${BASE_URL}/${id}`);
    return mapItem(data.data);
  },

  async create(payload: CreateMissionPayload): Promise<MissionWithLabels> {
    const { data } = await apiClient.post<{ data: MissionApiItem }>(BASE_URL, payload);
    return mapItem(data.data);
  },

  async update(id: string, payload: UpdateMissionPayload): Promise<MissionWithLabels> {
    const { data } = await apiClient.put<{ data: MissionApiItem }>(`${BASE_URL}/${id}`, payload);
    return mapItem(data.data);
  },

  async remove(id: string): Promise<void> {
    await apiClient.delete(`${BASE_URL}/${id}`);
  },

  async changeStatus(id: string, statusId: string, comment?: string): Promise<StatusChangeResult> {
    const { data } = await apiClient.post<{ data: MissionApiItem }>(`${BASE_URL}/${id}/change-status`, {
      status_id: statusId,
      comment: comment ?? null,
    });
    const mission = mapItem(data.data);

    const history: HistoryWithLabels = {
      id: crypto.randomUUID(),
      mission_id: mission.id,
      user_id: mission.supervisor_id ?? null,
      old_status: null,
      new_status: mission.status_name ?? mission.status_code ?? '',
      comment: comment ?? null,
      created_at: new Date().toISOString(),
      mission_number: mission.mission_number,
      user_name: mission.supervisor_name,
      old_status_label: undefined,
      new_status_label: mission.status_name ?? undefined,
    };

    return { mission, history };
  },
};
