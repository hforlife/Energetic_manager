import { create } from 'zustand';
import { auditLogRepository } from '../repositories';
import type { AuditLogWithLabels } from '../types/audit-log.types';

interface AuditLogsState {
  logs: AuditLogWithLabels[];
  isLoading: boolean;
  error: string | null;

  fetchLogs: () => Promise<void>;
  clearError: () => void;
}

function getErrorMessage(error: unknown): string {
  if (error && typeof error === 'object' && 'message' in error) {
    const message = (error as { message?: unknown }).message;
    if (typeof message === 'string' && message.length > 0) return message;
  }
  if (error instanceof Error && error.message) return error.message;
  return 'Une erreur est survenue';
}

export const useAuditLogsStore = create<AuditLogsState>((set) => {
  let inFlight: Promise<void> | null = null;

  return {
    logs: [],
    isLoading: false,
    error: null,

    fetchLogs: () => {
      if (inFlight) return inFlight;
      set({ isLoading: true, error: null });
      const request = auditLogRepository
        .listAll()
        .then((logs) => {
          set({ logs, isLoading: false });
        })
        .catch((error) => {
          set({ error: getErrorMessage(error), isLoading: false });
        })
        .finally(() => {
          inFlight = null;
        });
      inFlight = request;
      return request;
    },

    clearError: () => set({ error: null }),
  };
});