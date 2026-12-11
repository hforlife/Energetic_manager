import { z } from 'zod';

export const complaintPriorityEnum = z.enum(['CRITIQUE', 'HAUTE', 'MOYENNE', 'BASSE']);

export const complaintChannelEnum = z.enum(['MOBILE', 'AGENCE', 'GUICHET', 'APPEL']);

/**
 * Schéma de base — reflète la table `complaints`
 */
export const complaintSchema = z.object({
  id: z.string().uuid(),
  complaint_number: z.string().min(1),
  subscriber_id: z.string().uuid().nullable().optional(),
  category_id: z.string().uuid(),
  status_id: z.string().uuid(),
  handled_by: z.string().uuid().nullable().optional(),
  address_id: z.string().uuid().nullable().optional(),
  channel: complaintChannelEnum.nullable().optional(),
  priority: complaintPriorityEnum.nullable().optional(),
  subcategory: z.string().nullable().optional(),
  description: z.string().nullable().optional(),
  submitted_at: z.string().nullable().optional(),
  resolved_at: z.string().datetime().nullable().optional(),
  closed_at: z.string().datetime().nullable().optional(),
  created_at: z.string().datetime().nullable().optional(),
  updated_at: z.string().datetime().nullable().optional(),
});

export type ComplaintSchema = typeof complaintSchema;