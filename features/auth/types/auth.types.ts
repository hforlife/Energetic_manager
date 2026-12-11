export interface AuthRole {
  id: string;
  name: string;
  description?: string | null;
}

/**
 * Utilisateur authentifié, tel que renvoyé par UserResource côté backend,
 * enrichi de champs calculés pour le Topbar (name, roleTitle).
 */
export interface AuthUser {
  id: string;
  employee_code: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string | null;
  status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
  email_verified_at: string | null;
  roles: AuthRole[];
  permissions: string[];
  created_at: string | null;
  updated_at: string | null;
  name: string;
  roleTitle: string;
  avatarUrl: string | null;
}

export interface LoginResponse {
  user: AuthUser;
  token: string;
  token_type: 'Bearer';
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface ForgotPasswordPayload {
  email: string;
}

export interface ResetPasswordPayload {
  email: string;
  token: string;
  password: string;
  password_confirmation: string;
}