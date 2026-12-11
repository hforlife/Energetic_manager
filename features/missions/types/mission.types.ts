import { z } from 'zod';
import {
  missionSchema,
  missionPriorityEnum,
} from '../schemas/mission.schema';

export type Mission = z.infer<typeof missionSchema>;
export type MissionPriority = z.infer<typeof missionPriorityEnum>;

export interface MissionWithLabels extends Mission {
  mission_type_name?: string;
  status_name?: string;
  status_code?: string;
  supervisor_name?: string;
  subscriber_number?: string;
  subscriber_name?: string;
  subscriber_phone?: string;
  subscriber_email?: string;
  address_line?: string;
}

export interface CreateMissionPayload {
  mission_number?: string;
  type_id: string;
  status_id: string;
  supervisor_id?: string | null;
  subscriber_id?: string | null;
  complaint_id?: string | null;
  incident_id?: string | null;
  address_id?: string | null;
  priority?: MissionPriority | null;
  scheduled_date?: string | null;
  scheduled_time?: string | null;
  objective?: string | null;
  description?: string | null;
}

export type UpdateMissionPayload = Partial<CreateMissionPayload>;

export interface AgentAssignmentPayload {
  user_id: string;
  assignment_role?: string | null;
}