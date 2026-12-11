import { apiClient } from '@/lib/api/client';
import type { ApiPaginatedResponse, ListQueryParams } from '@/lib/api/api.types';
import type { CreateUserPayload, UpdateUserPayload, UserWithRoles } from '../types/user.types';

const BASE_URL = '/users';

export const userRepository = {
  async nextEmployeeCode(): Promise<string> {
    const { data } = await apiClient.get<{ data: { employee_code: string } }>(
      `${BASE_URL}/next-employee-code`
    );
    return data.data.employee_code;
  },

  async list(params?: ListQueryParams): Promise<ApiPaginatedResponse<UserWithRoles>> {
    const { data } = await apiClient.get<ApiPaginatedResponse<UserWithRoles>>(BASE_URL, {
      params,
    });
    return data;
  },

  async listAll(): Promise<UserWithRoles[]> {
    const { data } = await apiClient.get<ApiPaginatedResponse<UserWithRoles>>(BASE_URL, {
      params: { per_page: 100 },
    });
    return data.data;
  },

  async getById(id: string): Promise<UserWithRoles> {
    const { data } = await apiClient.get<{ data: UserWithRoles }>(`${BASE_URL}/${id}`);
    return data.data;
  },

  async create(payload: CreateUserPayload): Promise<UserWithRoles> {
    const { data } = await apiClient.post<{ data: UserWithRoles }>(BASE_URL, payload);
    return data.data;
  },

  async update(id: string, payload: UpdateUserPayload): Promise<UserWithRoles> {
    const { data } = await apiClient.put<{ data: UserWithRoles }>(`${BASE_URL}/${id}`, payload);
    return data.data;
  },

  async remove(id: string): Promise<void> {
    await apiClient.delete(`${BASE_URL}/${id}`);
  },
};