import { z } from 'zod';

export const changeValidationStatusEnum = z.enum([
  'PENDING',
  'VALIDATED',
  'REJECTED',
]);

export const meterChangeSchema = z.object({
  id: z.string().uuid(),
  old_meter_id: z.string().uuid().nullable().optional(),
  new_meter_id: z.string().uuid(),
  installation_id: z.string().uuid().nullable().optional(),
  performed_by: z.string().uuid().nullable().optional(),
  old_index: z.number().nullable().optional(),
  new_index: z.number(),
  reason: z.string().max(100).nullable().optional(),
  validation_status: changeValidationStatusEnum.default('PENDING'),
  change_date: z.string(),
  validated_at: z.string().nullable().optional(),
});

export const createMeterChangeSchema = meterChangeSchema.omit({
  id: true,
});

export type MeterChangeSchema = typeof meterChangeSchema;