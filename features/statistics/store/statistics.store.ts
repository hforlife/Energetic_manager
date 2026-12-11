import { create } from 'zustand';
import { statisticsRepository } from '../repositories';
import type { GlobalStatistics } from '../types';
import type { ApiError } from '@/lib/api/client';

interface StatisticsState {
  statistics: GlobalStatistics | null;
  isLoading: boolean;
  error: ApiError | null;

  fetchStatistics: () => Promise<void>;
  clearError: () => void;
}

export const useStatisticsStore = create<StatisticsState>((set) => ({
  statistics: null,
  isLoading: false,
  error: null,

  fetchStatistics: async () => {
    set({ isLoading: true, error: null });
    try {
      const statistics = await statisticsRepository.getGlobalStatistics();
      set({ statistics, isLoading: false });
    } catch (error) {
      set({ error: error as ApiError, isLoading: false });
    }
  },

  clearError: () => set({ error: null }),
}));