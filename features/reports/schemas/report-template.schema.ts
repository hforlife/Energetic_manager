import { z } from 'zod';

/**
 * Schéma de base — reflète la table `report_templates`
 */
export const reportTemplateSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1),
  content_html: z.string().nullable().optional(),
  active: z.boolean().default(true),
  created_by: z.string().uuid().nullable().optional(),
  created_at: z.string().datetime().nullable().optional(),
  updated_at: z.string().datetime().nullable().optional(),
});

export type ReportTemplateSchema = typeof reportTemplateSchema;