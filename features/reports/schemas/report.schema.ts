import { z } from 'zod';

export const reportStatusEnum = z.enum(['BROUILLON', 'SOUMIS', 'VALIDE', 'REJETE']);

/**
 * Schéma de base — reflète la table `reports`
 */
export const reportSchema = z.object({
  id: z.string().uuid(),
  report_number: z.string().min(1),
  template_id: z.string().uuid().nullable().optional(),
  mission_id: z.string().uuid(),
  created_by: z.string().uuid().nullable().optional(),
  title: z.string().min(1),
  content_html: z.string().nullable().optional(),
  conclusion: z.string().nullable().optional(),
  status: reportStatusEnum.default('BROUILLON'),
  validated_at: z.string().datetime().nullable().optional(),
  created_at: z.string().datetime().nullable().optional(),
  updated_at: z.string().datetime().nullable().optional(),
});

export type ReportSchema = typeof reportSchema;