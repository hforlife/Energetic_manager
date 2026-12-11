import { z } from 'zod';
import {
  meterSchema,
  createMeterSchema,
  updateMeterSchema,
  meterStatusEnum,
} from '../schemas/meter.schema';

export type Meter = z.infer<typeof meterSchema>;
export type CreateMeterPayload = z.infer<typeof createMeterSchema>;
export type UpdateMeterPayload = z.infer<typeof updateMeterSchema>;
export type MeterStatus = z.infer<typeof meterStatusEnum>;

export interface MeterWithType extends Meter {
  meter_type_name?: string;
}