import { apiClient } from '@/lib/api/client';
import type { ApiPaginatedResponse, ListQueryParams } from '@/lib/api/api.types';
import type { Permission, CreatePermissionPayload, UpdatePermissionPayload } from '../types/permission.types';
import type { PermissionCatalog } from '../types/permission-catalog';
import { FALLBACK_CATALOG } from '../types/permission-catalog';

const BASE_URL = '/permissions';

export const permissionRepository = {
  /** Catalogue modules + actions pour la génération automatique. */
  async catalog(): Promise<PermissionCatalog> {
    try {
      const { data } = await apiClient.get<{
        success: boolean;
        message: string;
        data: PermissionCatalog;
      }>(`${BASE_URL}/catalog`);
      return data.data;
    } catch {
      return FALLBACK_CATALOG;
    }
  },
  async list(params?: ListQueryParams): Promise<ApiPaginatedResponse<Permission>> {
    const { data } = await apiClient.get<ApiPaginatedResponse<Permission>>(BASE_URL, {
      params,
    });
    return data;
  },

  async listAll(): Promise<Permission[]> {
    const { data } = await apiClient.get<ApiPaginatedResponse<Permission>>(BASE_URL, {
      params: { per_page: 100 },
    });
    return data.data;
  },

  async getById(id: string): Promise<Permission> {
    const { data } = await apiClient.get<{ data: Permission }>(`${BASE_URL}/${id}`);
    return data.data;
  },

  async create(payload: CreatePermissionPayload): Promise<Permission> {
    const { data } = await apiClient.post<{ data: Permission }>(BASE_URL, payload);
    return data.data;
  },

  async update(id: string, payload: UpdatePermissionPayload): Promise<Permission> {
    const { data } = await apiClient.put<{ data: Permission }>(`${BASE_URL}/${id}`, payload);
    return data.data;
  },

  async remove(id: string): Promise<void> {
    await apiClient.delete(`${BASE_URL}/${id}`);
  },
};