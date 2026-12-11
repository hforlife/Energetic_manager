import { z } from 'zod';

export const meterStatusEnum = z.enum([
  'EN_SERVICE',
  'HORS_SERVICE',
  'EN_REPARATION',
  'RETIRE',
]);

export const meterSchema = z.object({
  id: z.string().uuid(),
  installation_id: z.string().uuid().nullable().optional(),
  meter_type_id: z.string().uuid(),
  meter_number: z.string().min(1).max(30),
  reference: z.string().max(50).nullable().optional(),
  brand: z.string().max(50).nullable().optional(),
  model: z.string().max(50).nullable().optional(),
  power: z.number().nullable().optional(),
  caliber: z.string().max(20).nullable().optional(),
  subscribed_current: z.number().int().nullable().optional(),
  installed_at: z.string().nullable().optional(),
  removed_at: z.string().nullable().optional(),
  status: meterStatusEnum.default('EN_SERVICE'),
  initial_index: z.number().default(0),
  created_at: z.string().datetime().nullable().optional(),
  updated_at: z.string().datetime().nullable().optional(),
});

export const createMeterSchema = meterSchema.omit({
  id: true,
  meter_number: true,
  created_at: true,
  updated_at: true,
});

export const updateMeterSchema = createMeterSchema.partial();

export type MeterSchema = typeof meterSchema;