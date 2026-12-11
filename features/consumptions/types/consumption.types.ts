import { z } from 'zod';
import { consumptionSchema } from '../schemas/consumption.schema';

export type Consumption = z.infer<typeof consumptionSchema>;

export interface ConsumptionWithLabels extends Consumption {
  subscriber_number?: string;
  subscriber_name?: string;
  customer_type?: string;
  meter_number?: string;
}