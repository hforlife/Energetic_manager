import { z } from 'zod';

export const auditLogSchema = z.object({
  id: z.string().uuid(),
  user_id: z.string().uuid().nullable().optional(),
  action: z.string().max(50),
  entity_type: z.string().max(100),
  entity_id: z.string().uuid().nullable().optional(),
  old_values: z.string().nullable().optional(),
  new_values: z.string().nullable().optional(),
  ip_address: z.string().max(45).nullable().optional(),
  created_at: z.string().datetime().nullable().optional(),
});

export type AuditLogSchema = typeof auditLogSchema;
