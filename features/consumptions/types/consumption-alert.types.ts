import { z } from 'zod';
import {
  consumptionAlertSchema,
  consumptionAlertStatusEnum,
} from '../schemas/consumption-alert.schema';

export type ConsumptionAlert = z.infer<typeof consumptionAlertSchema>;
export type ConsumptionAlertStatus = z.infer<typeof consumptionAlertStatusEnum>;