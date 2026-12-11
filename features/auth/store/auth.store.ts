import { create } from 'zustand';
import { authRepository } from '../repositories';
import type {
  AuthUser,
  ForgotPasswordPayload,
  LoginPayload,
  ResetPasswordPayload,
} from '../types/auth.types';
import type { ApiError } from '@/lib/api/client';

export interface Toast {
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
}

interface AuthState {
  isLoggedIn: boolean;
  currentUser: AuthUser | null;
  isLoading: boolean;
  error: ApiError | null;
  toasts: Toast[];

  login: (payload: LoginPayload) => Promise<void>;
  logout: () => Promise<void>;
  fetchMe: () => Promise<void>;
  forgotPassword: (payload: ForgotPasswordPayload) => Promise<void>;
  resetPassword: (payload: ResetPasswordPayload) => Promise<void>;
  clearError: () => void;
  addToast: (message: string, type: Toast['type']) => void;
  removeToast: (index: number) => void;
}

function mapUser(user: AuthUser): AuthUser {
  const roles = user.roles ?? [];
  return {
    ...user,
    roles,
    permissions: user.permissions ?? [],
    name: `${user.first_name} ${user.last_name}`.trim(),
    roleTitle: roles[0]?.name ?? 'Utilisateur',
    avatarUrl: null,
  };
}

export const useAuthStore = create<AuthState>((set) => ({
  isLoggedIn: false,
  currentUser: null,
  isLoading: false,
  error: null,
  toasts: [],

  login: async (payload) => {
    set({ isLoading: true, error: null });
    try {
      const result = await authRepository.login(payload);
      set({
        isLoggedIn: true,
        currentUser: mapUser(result.user),
        isLoading: false,
      });
    } catch (error) {
      set({ error: error as ApiError, isLoading: false });
      throw error;
    }
  },

  logout: async () => {
    try {
      await authRepository.logout();
    } catch {
      // Déconnexion locale quoi qu'il arrive
    } finally {
      set({ isLoggedIn: false, currentUser: null });
    }
  },

  fetchMe: async () => {
    set({ isLoading: true, error: null });
    try {
      const { data } = await authRepository.me();
      set({ currentUser: mapUser(data as AuthUser), isLoggedIn: true, isLoading: false });
    } catch (error) {
      set({ error: error as ApiError, isLoading: false });
      throw error;
    }
  },

  forgotPassword: async (payload) => {
    set({ isLoading: true, error: null });
    try {
      await authRepository.forgotPassword(payload);
      set({ isLoading: false });
    } catch (error) {
      set({ error: error as ApiError, isLoading: false });
      throw error;
    }
  },

  resetPassword: async (payload) => {
    set({ isLoading: true, error: null });
    try {
      await authRepository.resetPassword(payload);
      set({ isLoading: false });
    } catch (error) {
      set({ error: error as ApiError, isLoading: false });
      throw error;
    }
  },

  clearError: () => set({ error: null }),

  addToast: (message, type) =>
    set((state) => ({ toasts: [...state.toasts, { message, type }] })),

  removeToast: (index) =>
    set((state) => ({
      toasts: state.toasts.filter((_, i) => i !== index),
    })),
}));

/** Vérifie qu'un utilisateur possède une permission (codes, ex. "users.view"). */
export function hasPermission(user: AuthUser | null, code: string): boolean {
  return user?.permissions?.includes(code) ?? false;
}

/** Vérifie qu'un utilisateur possède un rôle (ex. "Administrateur"). */
export function hasRole(user: AuthUser | null, roleName: string): boolean {
  return user?.roles?.some((role) => role.name === roleName) ?? false;
}

/**
 * Vérifie qu'un utilisateur peut effectuer une action sur un module.
 * L'administrateur a toujours tous les droits. Le droit `manage` couvre
 * create/edit/delete. Les modules ne disposant que de `view` sont en
 * lecture seule pour les non-administrateurs.
 */
export function hasModulePermission(
  user: AuthUser | null,
  module: string,
  action: 'view' | 'create' | 'edit' | 'update' | 'delete' | 'manage' | 'export',
): boolean {
  if (hasRole(user, 'Administrateur')) return true;
  if (user?.permissions?.includes(`${module}.${action}`)) return true;
  if (action !== 'manage' && user?.permissions?.includes(`${module}.manage`)) return true;
  return false;
}