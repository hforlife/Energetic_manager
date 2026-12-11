import { z } from 'zod';
import {
  incidentSchema,
  incidentPriorityEnum,
} from '../schemas/incident.schema';

export type Incident = z.infer<typeof incidentSchema>;
export type IncidentPriority = z.infer<typeof incidentPriorityEnum>;

export interface IncidentWithLabels extends Incident {
  type_name?: string;
  status_name?: string;
  status_code?: string;
  subscriber_number?: string;
  reporter_name?: string;
  handled_by_name?: string;
}

export interface CreateIncidentPayload {
  incident_number?: string;
  type_id: string;
  status_id?: string;
  subscriber_id?: string | null;
  installation_id?: string | null;
  address_id?: string | null;
  reporter_type?: string | null;
  reporter_first_name?: string | null;
  reporter_last_name?: string | null;
  reporter_phone?: string | null;
  priority?: IncidentPriority | null;
  description?: string | null;
}

export type UpdateIncidentPayload = Partial<CreateIncidentPayload>;

export interface IncidentSubscriber {
  id: string;
  number: string;
}