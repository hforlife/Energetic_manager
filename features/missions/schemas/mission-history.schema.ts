import { z } from 'zod';

/**
 * Schéma de base — reflète la table `mission_histories`
 */
export const missionHistorySchema = z.object({
  id: z.string().uuid(),
  mission_id: z.string().uuid(),
  user_id: z.string().uuid().nullable().optional(),
  old_status: z.string().nullable().optional(),
  new_status: z.string().nullable().optional(),
  comment: z.string().nullable().optional(),
  created_at: z.string().datetime().nullable().optional(),
});

export type MissionHistorySchema = typeof missionHistorySchema;