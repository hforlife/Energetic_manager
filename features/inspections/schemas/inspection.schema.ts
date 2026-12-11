import { z } from 'zod';

/**
 * Schéma de base — reflète la table `inspections`
 */
export const inspectionSchema = z.object({
  id: z.string().uuid(),
  inspection_number: z.string().min(1),
  mission_id: z.string().uuid(),
  installation_id: z.string().uuid().nullable().optional(),
  meter_id: z.string().uuid().nullable().optional(),
  performed_by: z.string().uuid().nullable().optional(),
  result_id: z.string().uuid().nullable().optional(),
  general_condition: z.string().nullable().optional(),
  compliant: z.boolean().nullable().optional(),
  location_status: z.string().nullable().optional(),
  description: z.string().nullable().optional(),
  observations: z.string().nullable().optional(),
  inspection_date: z.string().nullable().optional(),
  inspection_time: z.string().nullable().optional(),
  digital_signature: z.string().nullable().optional(),
  created_at: z.string().datetime().nullable().optional(),
  updated_at: z.string().datetime().nullable().optional(),
});

export type InspectionSchema = typeof inspectionSchema;