import { z } from 'zod';

/**
 * Schéma de base — reflète la table `inspection_items`
 */
export const inspectionItemSchema = z.object({
  id: z.string().uuid(),
  inspection_id: z.string().uuid(),
  code: z.string().nullable().optional(),
  label: z.string().min(1),
  result: z.string().nullable().optional(),
  observation: z.string().nullable().optional(),
  created_at: z.string().datetime().nullable().optional(),
  updated_at: z.string().datetime().nullable().optional(),
});

export type InspectionItemSchema = typeof inspectionItemSchema;