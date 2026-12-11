import { z } from 'zod';

export const periodTypeEnum = z.enum(['MENSUEL', 'TRIMESTRIEL', 'ANNUEL']);

/**
 * Schéma de base — reflète la table `consumption_statistics`
 * Statistiques agrégées de consommation globale (lecture seule)
 */
export const consumptionStatisticSchema = z.object({
  id: z.string().uuid(),
  consumption_id: z.string().uuid().nullable().optional(),
  period_type: periodTypeEnum,
  average_kwh: z.number().nullable().optional(),
  minimum_kwh: z.number().nullable().optional(),
  maximum_kwh: z.number().nullable().optional(),
  variation_percent: z.number().nullable().optional(),
  calculated_at: z.string(),
});

export type ConsumptionStatisticSchema = typeof consumptionStatisticSchema;