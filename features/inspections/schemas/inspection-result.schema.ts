import { z } from 'zod';

/**
 * Schéma de base — reflète la table `inspection_results`
 */
export const inspectionResultSchema = z.object({
  id: z.string().uuid(),
  code: z.string().min(1),
  name: z.string().min(1),
  created_at: z.string().datetime().nullable().optional(),
  updated_at: z.string().datetime().nullable().optional(),
});

export type InspectionResultSchema = typeof inspectionResultSchema;