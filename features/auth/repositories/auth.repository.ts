import { apiClient } from '@/lib/api/client';
import type {
  LoginPayload,
  LoginResponse,
  ForgotPasswordPayload,
  ResetPasswordPayload,
} from '../types/auth.types';
import type { ApiSingleResponse } from '@/lib/api/api.types';

interface MeResponse {
  id: string;
  employee_code: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string | null;
  status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
  email_verified_at: string | null;
  roles: { id: string; name: string; description?: string | null }[];
  permissions: string[];
  created_at: string | null;
  updated_at: string | null;
}

export const authRepository = {
  async login(payload: LoginPayload): Promise<LoginResponse> {
    const { data } = await apiClient.post<{ data: LoginResponse }>(
      '/auth/login',
      payload
    );
    return data.data;
  },

  async me(): Promise<ApiSingleResponse<MeResponse>> {
    const { data } = await apiClient.get<ApiSingleResponse<MeResponse>>(
      '/auth/me'
    );
    return data;
  },

  async logout(): Promise<void> {
    await apiClient.post('/auth/logout');
  },

  async forgotPassword(payload: ForgotPasswordPayload): Promise<void> {
    await apiClient.post('/auth/forgot-password', payload);
  },

  async resetPassword(payload: ResetPasswordPayload): Promise<void> {
    await apiClient.post('/auth/reset-password', payload);
  },
};