import { z } from 'zod';
import {
  consumptionStatisticSchema,
  periodTypeEnum,
} from '../schemas/consumption-statistic.schema';

export type ConsumptionStatistic = z.infer<typeof consumptionStatisticSchema>;
export type PeriodType = z.infer<typeof periodTypeEnum>;

export interface StatisticWithLabel extends ConsumptionStatistic {
  period_label?: string;
}