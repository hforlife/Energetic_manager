import { create } from 'zustand';
import {
  consumptionRepository,
  consumptionStatisticRepository,
  consumptionAlertRepository,
} from '../repositories';
import type { ConsumptionWithLabels } from '../types/consumption.types';
import type { StatisticWithLabel } from '../types/consumption-statistic.types';
import type { ConsumptionAlert } from '../types/consumption-alert.types';
import type { ApiError } from '@/lib/api/client';

interface ConsumptionState {
  consumptions: ConsumptionWithLabels[];
  statistics: StatisticWithLabel[];
  alerts: ConsumptionAlert[];

  isLoading: boolean;
  error: ApiError | null;

  fetchConsumptions: () => Promise<void>;
  fetchStatistics: () => Promise<void>;
  fetchAlerts: () => Promise<void>;

  clearError: () => void;
}

export const useConsumptionStore = create<ConsumptionState>((set, get) => ({
  consumptions: [],
  statistics: [],
  alerts: [],

  isLoading: false,
  error: null,

  fetchConsumptions: async () => {
    set({ isLoading: true, error: null });
    try {
      const consumptions = await consumptionRepository.listAll();
      set({ consumptions, isLoading: false });
    } catch (error) {
      set({ error: error as ApiError, isLoading: false });
    }
  },

  fetchStatistics: async () => {
    set({ isLoading: true, error: null });
    try {
      const statistics = await consumptionStatisticRepository.listAll();
      set({ statistics, isLoading: false });
    } catch (error) {
      set({ error: error as ApiError, isLoading: false });
    }
  },

  fetchAlerts: async () => {
    set({ isLoading: true, error: null });
    try {
      const currentConsumptions = get().consumptions;
      const [alerts, consumptions] = await Promise.all([
        consumptionAlertRepository.listAll(),
        currentConsumptions.length > 0
          ? Promise.resolve(currentConsumptions)
          : consumptionRepository.listAll(),
      ]);
      set({ alerts, consumptions, isLoading: false });
    } catch (error) {
      set({ error: error as ApiError, isLoading: false });
    }
  },

  clearError: () => set({ error: null }),
}));