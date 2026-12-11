import { z } from 'zod';

export const consumptionAlertStatusEnum = z.enum(['NOUVELLE', 'EN_ATTENTE', 'TRAITEE']);

/**
 * Schéma de base — reflète la table `consumption_alerts`
 * Alertes générées sur la consommation globale (lecture seule)
 */
export const consumptionAlertSchema = z.object({
  id: z.string().uuid(),
  consumption_id: z.string().uuid().nullable().optional(),
  alert_type: z.string().min(1).max(30),
  threshold_value: z.number().nullable().optional(),
  actual_value: z.number().nullable().optional(),
  status: consumptionAlertStatusEnum.default('NOUVELLE'),
  message: z.string().nullable().optional(),
  created_at: z.string().datetime().nullable().optional(),
});

export type ConsumptionAlertSchema = typeof consumptionAlertSchema;