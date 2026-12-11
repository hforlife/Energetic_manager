import { apiClient } from '@/lib/api/client';
import type { ApiPaginatedResponse, ListQueryParams } from '@/lib/api/api.types';
import type {
  InstallationWithRelations,
  CreateInstallationPayload,
  UpdateInstallationPayload,
} from '../types/installation.types';
import type { InstallationStatus } from '../types/installation.types';

const BASE_URL = '/v1/installations';

interface InstallationApiItem {
  id: string;
  subscriber_id: string;
  address_id: string | null;
  installation_number: string;
  installation_type: string;
  connection_type: string;
  contracted_power: number | string | null;
  connection_date: string | null;
  status: string;
  description: string | null;
  subscriber?: {
    full_name: string;
    subscriber_number: string;
  } | null;
  address?: {
    address_line: string;
  } | null;
  created_at?: string | null;
  updated_at?: string | null;
}

function mapItem(item: InstallationApiItem): InstallationWithRelations {
  return {
    id: item.id,
    subscriber_id: item.subscriber_id,
    address_id: item.address_id,
    installation_number: item.installation_number,
    installation_type: item.installation_type as InstallationWithRelations['installation_type'],
    connection_type: item.connection_type as InstallationWithRelations['connection_type'],
    contracted_power: item.contracted_power != null ? Number(item.contracted_power) : null,
    connection_date: item.connection_date,
    status: item.status as InstallationStatus,
    description: item.description,
    subscriber_name: item.subscriber?.full_name,
    subscriber_number: item.subscriber?.subscriber_number,
    address_line: item.address?.address_line,
    created_at: item.created_at,
    updated_at: item.updated_at,
  };
}

export const installationRepository = {
  async nextInstallationNumber(): Promise<string> {
    const { data } = await apiClient.get<{ data: { installation_number: string } }>(
      `${BASE_URL}/next-installation-number`
    );
    return data.data.installation_number;
  },

  async list(params?: ListQueryParams): Promise<ApiPaginatedResponse<InstallationWithRelations>> {
    const { data } = await apiClient.get<ApiPaginatedResponse<InstallationApiItem>>(BASE_URL, { params });
    return {
      ...data,
      data: data.data.map(mapItem),
    };
  },

  async listAll(): Promise<InstallationWithRelations[]> {
    const { data } = await apiClient.get<ApiPaginatedResponse<InstallationApiItem>>(BASE_URL, {
      params: { per_page: 100 },
    });
    return data.data.map(mapItem);
  },

  async getById(id: string): Promise<InstallationWithRelations> {
    const { data } = await apiClient.get<{ data: InstallationApiItem }>(`${BASE_URL}/${id}`);
    return mapItem(data.data);
  },

  async create(payload: CreateInstallationPayload): Promise<InstallationWithRelations> {
    const { data } = await apiClient.post<{ data: InstallationApiItem }>(BASE_URL, payload);
    return mapItem(data.data);
  },

  async update(id: string, payload: UpdateInstallationPayload): Promise<InstallationWithRelations> {
    const { data } = await apiClient.put<{ data: InstallationApiItem }>(`${BASE_URL}/${id}`, payload);
    return mapItem(data.data);
  },

  async remove(id: string): Promise<void> {
    await apiClient.delete(`${BASE_URL}/${id}`);
  },
};