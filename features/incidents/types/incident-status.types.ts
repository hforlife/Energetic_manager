import { z } from 'zod';
import { incidentStatusSchema } from '../schemas/incident-status.schema';

export type IncidentStatus = z.infer<typeof incidentStatusSchema>;

export const defaultIncidentStatusCode = 'NOUVEAU' as const;