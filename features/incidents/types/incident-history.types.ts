import { z } from 'zod';
import { incidentHistorySchema } from '../schemas/incident-history.schema';

export type IncidentHistory = z.infer<typeof incidentHistorySchema>;

export interface IncidentHistoryWithLabels extends IncidentHistory {
  incident_number?: string;
  user_name?: string;
  old_status_label?: string;
  new_status_label?: string;
}