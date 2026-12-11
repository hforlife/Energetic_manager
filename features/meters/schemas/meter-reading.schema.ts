import { z } from 'zod';

export const meterReadingSchema = z.object({
  id: z.string().uuid(),
  subscriber_id: z.string().uuid(),
  meter_id: z.string().uuid(),
  recorded_by: z.string().uuid().nullable().optional(),
  reading_date: z.string(),
  reading_index: z.number(),
  source: z.string().min(1).max(20),
  observation: z.string().nullable().optional(),
  created_at: z.string().datetime().nullable().optional(),
});

export const createMeterReadingSchema = meterReadingSchema.omit({
  id: true,
  created_at: true,
});

export type MeterReadingSchema = typeof meterReadingSchema;