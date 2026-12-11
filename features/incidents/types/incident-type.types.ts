import { z } from 'zod';
import { incidentTypeSchema } from '../schemas/incident-type.schema';

export type IncidentType = z.infer<typeof incidentTypeSchema>;

export interface CreateIncidentTypePayload {
  code: string;
  name: string;
  active: boolean;
}

export type UpdateIncidentTypePayload = Partial<CreateIncidentTypePayload>;