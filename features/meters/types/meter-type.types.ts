import { z } from 'zod';
import {
  meterTypeSchema,
  createMeterTypeSchema,
  updateMeterTypeSchema,
} from '../schemas/meter-type.schema';

export type MeterType = z.infer<typeof meterTypeSchema>;
export type CreateMeterTypePayload = z.infer<typeof createMeterTypeSchema>;
export type UpdateMeterTypePayload = z.infer<typeof updateMeterTypeSchema>;