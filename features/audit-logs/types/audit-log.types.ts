import { z } from 'zod';
import { auditLogSchema } from '../schemas/audit-log.schema';

export type AuditLog = z.infer<typeof auditLogSchema>;

export interface AuditLogWithLabels extends AuditLog {
  user_name?: string;
  user_email?: string | null;
}
