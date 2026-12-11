import { z } from 'zod';

export const missionPriorityEnum = z.enum(['HAUTE', 'MOYENNE', 'BASSE']);

/**
 * Schéma de base — reflète la table `missions`
 */
export const missionSchema = z.object({
  id: z.string().uuid(),
  mission_number: z.string().min(1),
  type_id: z.string().uuid(),
  status_id: z.string().uuid(),
  supervisor_id: z.string().uuid().nullable().optional(),
  subscriber_id: z.string().uuid().nullable().optional(),
  complaint_id: z.string().uuid().nullable().optional(),
  incident_id: z.string().uuid().nullable().optional(),
  address_id: z.string().uuid().nullable().optional(),
  priority: missionPriorityEnum.nullable().optional(),
  scheduled_date: z.string().nullable().optional(),
  scheduled_time: z.string().nullable().optional(),
  objective: z.string().nullable().optional(),
  description: z.string().nullable().optional(),
  started_at: z.string().nullable().optional(),
  completed_at: z.string().nullable().optional(),
  created_at: z.string().datetime().nullable().optional(),
  updated_at: z.string().datetime().nullable().optional(),
});

export type MissionSchema = typeof missionSchema;