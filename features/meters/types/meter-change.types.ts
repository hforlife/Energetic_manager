import { z } from 'zod';
import {
  meterChangeSchema,
  createMeterChangeSchema,
  changeValidationStatusEnum,
} from '../schemas/meter-change.schema';

export type MeterChange = z.infer<typeof meterChangeSchema>;
export type CreateMeterChangePayload = z.infer<typeof createMeterChangeSchema>;
export type ChangeValidationStatus = z.infer<typeof changeValidationStatusEnum>;

export interface ChangeWithLabels extends MeterChange {
  old_meter_number?: string;
  new_meter_number?: string;
}