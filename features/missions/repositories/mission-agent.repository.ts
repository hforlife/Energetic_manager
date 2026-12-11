import { apiClient } from '@/lib/api/client';
import type { AgentWithLabels } from '../types/mission-agent.types';
import type { AgentAssignmentPayload } from '../types/mission.types';

const BASE_URL = '/v1/missions';

export const missionAgentRepository = {
  async listAll(): Promise<AgentWithLabels[]> {
    const { data } = await apiClient.get<{ data: AgentWithLabels[] }>(`${BASE_URL}/agents`);
    return data.data;
  },

  async listAgents(missionId: string): Promise<AgentWithLabels[]> {
    const { data } = await apiClient.get<{ data: AgentWithLabels[] }>(`${BASE_URL}/${missionId}/agents`);
    return data.data;
  },

  async attachAgents(missionId: string, agents: AgentAssignmentPayload[]): Promise<AgentWithLabels[]> {
    const { data } = await apiClient.post<{ data: AgentWithLabels[] }>(`${BASE_URL}/${missionId}/agents`, { agents });
    return data.data;
  },

  async attachAgent(missionId: string, userId: string): Promise<AgentWithLabels> {
    const { data } = await apiClient.post<{ data: AgentWithLabels }>(`${BASE_URL}/${missionId}/agents`, { userId });
    return data.data;
  },

  async detachAgent(missionId: string, userId: string): Promise<void> {
    await apiClient.delete(`${BASE_URL}/${missionId}/agents/${userId}`);
  },

  async markCompleted(missionId: string, userId: string): Promise<AgentWithLabels> {
    const { data } = await apiClient.post<{ data: AgentWithLabels }>(`${BASE_URL}/${missionId}/agents/${userId}/complete`);
    return data.data;
  },
};
