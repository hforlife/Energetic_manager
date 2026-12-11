import { z } from 'zod';
import { missionHistorySchema } from '../schemas/mission-history.schema';

export type MissionHistory = z.infer<typeof missionHistorySchema>;

export interface HistoryWithLabels extends MissionHistory {
  mission_number?: string;
  user_name?: string;
  old_status_label?: string;
  new_status_label?: string;
}