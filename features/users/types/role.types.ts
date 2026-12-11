import { z } from 'zod';
import { roleSchema, createRoleSchema, updateRoleSchema } from '../schemas/role.schema';

export type Role = z.infer<typeof roleSchema>;
export type CreateRolePayload = z.infer<typeof createRoleSchema>;
export type UpdateRolePayload = z.infer<typeof updateRoleSchema>;

export interface RoleWithPermissions extends Role {
  permissions: { id: string; code: string; name: string }[];
}
