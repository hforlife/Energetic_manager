import { create } from 'zustand';
import { userRepository, roleRepository, permissionRepository } from '../repositories';
import type { UserWithRoles, CreateUserPayload, UpdateUserPayload } from '../types/user.types';
import type { Permission, CreatePermissionPayload, UpdatePermissionPayload } from '../types/permission.types';
import type { RoleWithPermissions, CreateRolePayload, UpdateRolePayload } from '../types/role.types';
import type { ApiError } from '@/lib/api/client';

export interface UsersState {
  users: UserWithRoles[];
  roles: RoleWithPermissions[];
  permissions: Permission[];
  isLoading: boolean;
  error: ApiError | null;

  fetchUsers: () => Promise<void>;
  fetchRoles: () => Promise<void>;
  fetchPermissions: () => Promise<void>;
  fetchNextEmployeeCode: () => Promise<string>;

  createUser: (payload: CreateUserPayload) => Promise<UserWithRoles>;
  updateUser: (id: string, payload: UpdateUserPayload) => Promise<UserWithRoles>;
  deleteUser: (id: string) => Promise<void>;

  createRole: (payload: CreateRolePayload) => Promise<RoleWithPermissions>;
  updateRole: (id: string, payload: UpdateRolePayload) => Promise<RoleWithPermissions>;
  deleteRole: (id: string) => Promise<void>;

  createPermission: (payload: CreatePermissionPayload) => Promise<Permission>;
  updatePermission: (id: string, payload: UpdatePermissionPayload) => Promise<Permission>;
  deletePermission: (id: string) => Promise<void>;

  clearError: () => void;
}

export const useUsersStore = create<UsersState>((set) => ({
  users: [],
  roles: [],
  permissions: [],
  isLoading: false,
  error: null,

  fetchUsers: async () => {
    set({ isLoading: true, error: null });
    try {
      const users = await userRepository.listAll();
      set({ users, isLoading: false });
    } catch (error) {
      set({ error: error as ApiError, isLoading: false });
    }
  },

  fetchRoles: async () => {
    set({ isLoading: true, error: null });
    try {
      const roles = await roleRepository.listAll();
      set({ roles, isLoading: false });
    } catch (error) {
      set({ error: error as ApiError, isLoading: false });
    }
  },

  fetchPermissions: async () => {
    set({ isLoading: true, error: null });
    try {
      const permissions = await permissionRepository.listAll();
      set({ permissions, isLoading: false });
    } catch (error) {
      set({ error: error as ApiError, isLoading: false });
    }
  },

  fetchNextEmployeeCode: async () => {
    return userRepository.nextEmployeeCode();
  },

  createUser: async (payload) => {
    const user = await userRepository.create(payload);
    set((state) => ({ users: [...state.users, user] }));
    return user;
  },

  updateUser: async (id, payload) => {
    const updated = await userRepository.update(id, payload);
    set((state) => ({
      users: state.users.map((u) => (u.id === id ? updated : u)),
    }));
    return updated;
  },

  deleteUser: async (id) => {
    await userRepository.remove(id);
    set((state) => ({ users: state.users.filter((u) => u.id !== id) }));
  },

  createRole: async (payload) => {
    const role = await roleRepository.create(payload);
    set((state) => ({ roles: [...state.roles, role] }));
    return role;
  },

  updateRole: async (id, payload) => {
    const updated = await roleRepository.update(id, payload);
    set((state) => ({
      roles: state.roles.map((r) => (r.id === id ? updated : r)),
    }));
    return updated;
  },

  deleteRole: async (id) => {
    await roleRepository.remove(id);
    set((state) => ({ roles: state.roles.filter((r) => r.id !== id) }));
  },

  createPermission: async (payload) => {
    const perm = await permissionRepository.create(payload);
    set((state) => ({ permissions: [...state.permissions, perm] }));
    return perm;
  },

  updatePermission: async (id, payload) => {
    const updated = await permissionRepository.update(id, payload);
    set((state) => ({
      permissions: state.permissions.map((p) => (p.id === id ? updated : p)),
    }));
    return updated;
  },

  deletePermission: async (id) => {
    await permissionRepository.remove(id);
    set((state) => ({
      permissions: state.permissions.filter((p) => p.id !== id),
    }));
  },

  clearError: () => set({ error: null }),
}));
