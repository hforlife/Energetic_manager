import { apiClient } from '@/lib/api/client';
import type { HistoryWithLabels } from '../types/mission-history.types';

const BASE_URL = '/v1/missions';

export const missionHistoryRepository = {
  async listAll(): Promise<HistoryWithLabels[]> {
    const { data } = await apiClient.get<{ data: HistoryWithLabels[] }>(`${BASE_URL}/histories`);
    return data.data;
  },

  async listByMission(missionId: string): Promise<HistoryWithLabels[]> {
    const { data } = await apiClient.get<{ data: HistoryWithLabels[] }>(`${BASE_URL}/${missionId}/histories`);
    return data.data;
  },
};
