import { z } from 'zod';

/**
 * Schéma de base — reflète la table `incident_types`
 */
export const incidentTypeSchema = z.object({
  id: z.string().uuid(),
  code: z.string().min(1),
  name: z.string().min(1),
  active: z.boolean(),
  created_at: z.string().datetime().nullable().optional(),
  updated_at: z.string().datetime().nullable().optional(),
});

export type IncidentTypeSchema = typeof incidentTypeSchema;