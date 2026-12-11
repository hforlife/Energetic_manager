import { z } from 'zod';

/**
 * Schéma de base — reflète la table `consumptions`
 * Consommation par abonné sur une période (lecture seule pour l'instant)
 */
export const consumptionSchema = z.object({
  id: z.string().uuid(),
  subscriber_id: z.string().uuid(),
  meter_id: z.string().uuid(),
  period_start: z.string(),
  period_end: z.string(),
  previous_index: z.number().nonnegative(),
  current_index: z.number().nonnegative(),
  consumption_kwh: z.number().nonnegative(),
  created_at: z.string().datetime().nullable().optional(),
  updated_at: z.string().datetime().nullable().optional(),
});

export type ConsumptionSchema = typeof consumptionSchema;