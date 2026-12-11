import { z } from 'zod';

export const meterTypeSchema = z.object({
  id: z.string().uuid(),
  code: z.string().min(1).max(20),
  name: z.string().min(1).max(100),
  technology: z.string().max(50).nullable().optional(),
  created_at: z.string().datetime().nullable().optional(),
  updated_at: z.string().datetime().nullable().optional(),
});

export const createMeterTypeSchema = meterTypeSchema.omit({
  id: true,
  created_at: true,
  updated_at: true,
});

export const updateMeterTypeSchema = createMeterTypeSchema.partial();

export type MeterTypeSchema = typeof meterTypeSchema;