import { z } from 'zod';
import { missionAgentSchema } from '../schemas/mission-agent.schema';

export type MissionAgent = z.infer<typeof missionAgentSchema>;

export interface AgentWithLabels extends MissionAgent {
  mission_number?: string;
  user_name?: string;
  user_role?: string;
}

export interface AssignAgentPayload {
  mission_id: string;
  user_id: string;
  assignment_role?: string | null;
  assigned_at?: string | null;
}

export type UpdateAgentPayload = Partial<Omit<AssignAgentPayload, 'mission_id' | 'user_id'>>;