import { z } from 'zod';
import { missionTypeSchema } from '../schemas/mission-type.schema';

export type MissionType = z.infer<typeof missionTypeSchema>;

export interface CreateMissionTypePayload {
  code: string;
  name: string;
}

export type UpdateMissionTypePayload = Partial<CreateMissionTypePayload>;