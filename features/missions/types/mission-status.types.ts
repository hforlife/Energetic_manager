import { z } from 'zod';
import { missionStatusSchema } from '../schemas/mission-status.schema';

export type MissionStatus = z.infer<typeof missionStatusSchema>;

export const activeStatusCodes = ['PLANIFIEE', 'ASSIGNEE', 'EN_COURS'] as const;