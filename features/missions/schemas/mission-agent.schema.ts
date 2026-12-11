import { z } from 'zod';

/**
 * Schéma de base — reflète la table `mission_agents`
 */
export const missionAgentSchema = z.object({
  id: z.string().uuid(),
  mission_id: z.string().uuid(),
  user_id: z.string().uuid(),
  assignment_role: z.string().nullable().optional(),
  assigned_at: z.string().datetime().nullable().optional(),
  completed_at: z.string().datetime().nullable().optional(),
  created_at: z.string().datetime().nullable().optional(),
  updated_at: z.string().datetime().nullable().optional(),
});

export type MissionAgentSchema = typeof missionAgentSchema;