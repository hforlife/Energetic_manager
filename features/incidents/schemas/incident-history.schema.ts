import { z } from 'zod';

/**
 * Schéma de base — reflète la table `incident_histories`
 */
export const incidentHistorySchema = z.object({
  id: z.string().uuid(),
  incident_id: z.string().uuid(),
  user_id: z.string().uuid(),
  old_status: z.string().nullable().optional(),
  new_status: z.string(),
  comment: z.string().nullable().optional(),
  created_at: z.string().datetime().nullable().optional(),
});

export type IncidentHistorySchema = typeof incidentHistorySchema;