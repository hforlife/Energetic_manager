import { apiClient } from '@/lib/api/client';
import type { ApiPaginatedResponse, ListQueryParams } from '@/lib/api/api.types';
import type { CreateRolePayload, RoleWithPermissions, UpdateRolePayload } from '../types/role.types';

const BASE_URL = '/roles';

export const roleRepository = {
  async list(params?: ListQueryParams): Promise<ApiPaginatedResponse<RoleWithPermissions>> {
    const { data } = await apiClient.get<ApiPaginatedResponse<RoleWithPermissions>>(BASE_URL, {
      params,
    });
    return data;
  },

  async listAll(): Promise<RoleWithPermissions[]> {
    const { data } = await apiClient.get<ApiPaginatedResponse<RoleWithPermissions>>(BASE_URL, {
      params: { per_page: 100 },
    });
    return data.data;
  },

  async getById(id: string): Promise<RoleWithPermissions> {
    const { data } = await apiClient.get<{ data: RoleWithPermissions }>(`${BASE_URL}/${id}`);
    return data.data;
  },

  async create(payload: CreateRolePayload): Promise<RoleWithPermissions> {
    const { data } = await apiClient.post<{ data: RoleWithPermissions }>(BASE_URL, payload);
    return data.data;
  },

  async update(id: string, payload: UpdateRolePayload): Promise<RoleWithPermissions> {
    const { data } = await apiClient.put<{ data: RoleWithPermissions }>(`${BASE_URL}/${id}`, payload);
    return data.data;
  },

  async remove(id: string): Promise<void> {
    await apiClient.delete(`${BASE_URL}/${id}`);
  },
};