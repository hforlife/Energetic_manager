import { z } from 'zod';

export const incidentPriorityEnum = z.enum(['BASSE', 'NORMALE', 'HAUTE', 'URGENTE']);

/**
 * Schéma de base — reflète la table `incidents`
 */
export const incidentSchema = z.object({
  id: z.string().uuid(),
  incident_number: z.string().min(1),
  type_id: z.string().uuid(),
  status_id: z.string().uuid(),
  subscriber_id: z.string().uuid().nullable().optional(),
  installation_id: z.string().uuid().nullable().optional(),
  reported_by: z.string().uuid().nullable().optional(),
  handled_by: z.string().uuid().nullable().optional(),
  address_id: z.string().uuid().nullable().optional(),
  reporter_type: z.string().nullable().optional(),
  reporter_first_name: z.string().nullable().optional(),
  reporter_last_name: z.string().nullable().optional(),
  reporter_phone: z.string().nullable().optional(),
  priority: incidentPriorityEnum.nullable().optional(),
  description: z.string().nullable().optional(),
  reported_at: z.string().datetime().nullable().optional(),
  resolved_at: z.string().datetime().nullable().optional(),
  created_at: z.string().datetime().nullable().optional(),
  updated_at: z.string().datetime().nullable().optional(),
});

export type IncidentSchema = typeof incidentSchema;