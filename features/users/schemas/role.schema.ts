import { z } from 'zod';

export const roleSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1).max(100),
  description: z.string().max(255).nullable().optional(),
  created_at: z.string().datetime().nullable().optional(),
  updated_at: z.string().datetime().nullable().optional(),
});

export const createRoleSchema = roleSchema
  .omit({
    id: true,
    created_at: true,
    updated_at: true,
  })
  .extend({
    permission_ids: z.array(z.string().uuid()).optional().default([]),
  });

export const updateRoleSchema = roleSchema
  .omit({
    id: true,
    created_at: true,
    updated_at: true,
  })
  .partial()
  .extend({
    permission_ids: z.array(z.string().uuid()).optional(),
  });

export type RoleSchema = typeof roleSchema;
