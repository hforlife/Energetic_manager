import { z } from 'zod';

/**
 * Schéma de base — reflète la table `complaint_categories`
 */
export const complaintCategorySchema = z.object({
  id: z.string().uuid(),
  code: z.string().min(1),
  name: z.string().min(1),
  created_at: z.string().datetime().nullable().optional(),
  updated_at: z.string().datetime().nullable().optional(),
});

export type ComplaintCategorySchema = typeof complaintCategorySchema;