import { z } from 'zod';
import {
  meterReadingSchema,
  createMeterReadingSchema,
} from '../schemas/meter-reading.schema';

export type MeterReading = z.infer<typeof meterReadingSchema>;
export type CreateMeterReadingPayload = z.infer<typeof createMeterReadingSchema>;

export interface ReadingWithLabels extends MeterReading {
  meter_number?: string;
  subscriber_number?: string;
}