import { create } from 'zustand';
import {
  reportTemplateRepository,
  reportRepository,
} from '../repositories';
import type { ReportReferences } from '../repositories/report.repository';
import type {
  ReportTemplate,
  ReportTemplateWithLabels,
  CreateReportTemplatePayload,
  UpdateReportTemplatePayload,
} from '../types/report-template.types';
import type {
  ReportWithLabels,
  ReportStatus,
  CreateReportPayload,
  UpdateReportPayload,
} from '../types/report.types';
import { buildPdfIdentity } from '@/lib/pdf';
import { downloadBlob } from '@/lib/utils/download';
import { archiveGeneratedDocument } from '@/features/documents/lib/archive-generated-document';
import {
  missionAgentRepository,
  missionHistoryRepository,
  missionRepository,
} from '@/features/missions/repositories';
import { useSettingsStore } from '@/features/settings/store/settings.store';
import {
  getSettingString,
  SETTING_KEYS,
} from '@/features/settings/types/setting.types';
import { buildReportPdfFromReport } from '../pdf/report-pdf';

interface ReportsState {
  reportTemplates: ReportTemplateWithLabels[];
  reports: ReportWithLabels[];
  references: ReportReferences | null;

  isLoading: boolean;
  isLoadingCode: boolean;
  error: string | null;

  fetchReportTemplates: () => Promise<void>;
  fetchReports: () => Promise<void>;
  fetchReferences: () => Promise<void>;
  fetchNextReportNumber: () => Promise<string>;

  createReport: (payload: CreateReportPayload) => Promise<ReportWithLabels>;
  updateReport: (id: string, payload: UpdateReportPayload) => Promise<ReportWithLabels>;
  deleteReport: (id: string) => Promise<void>;
  updateReportStatus: (id: string, status: ReportStatus) => Promise<ReportWithLabels>;
  generateReport: (id: string) => Promise<void>;

  createReportTemplate: (payload: CreateReportTemplatePayload) => Promise<ReportTemplate>;
  updateReportTemplate: (id: string, payload: UpdateReportTemplatePayload) => Promise<ReportTemplate>;
  deleteReportTemplate: (id: string) => Promise<void>;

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

export const useReportsStore = create<ReportsState>((set, get) => {
  let reportsInFlight: Promise<void> | null = null;
  let templatesInFlight: Promise<void> | null = null;
  let referencesInFlight: Promise<void> | null = null;

  return {
    reportTemplates: [],
    reports: [],
    references: null,

    isLoading: false,
    isLoadingCode: false,
    error: null,

    fetchReportTemplates: () => {
      if (templatesInFlight) return templatesInFlight;
      set({ isLoading: true, error: null });
      const request = reportTemplateRepository
        .listAll()
        .then((reportTemplates) => {
          set({ reportTemplates, isLoading: false });
        })
        .catch((error) => {
          set({ error: getErrorMessage(error), isLoading: false });
        })
        .finally(() => {
          templatesInFlight = null;
        });
      templatesInFlight = request;
      return request;
    },

    fetchReports: () => {
      if (reportsInFlight) return reportsInFlight;
      set({ isLoading: true, error: null });
      const request = reportRepository
        .listAll()
        .then((reports) => {
          set({ reports, isLoading: false });
        })
        .catch((error) => {
          set({ error: getErrorMessage(error), isLoading: false });
        })
        .finally(() => {
          reportsInFlight = null;
        });
      reportsInFlight = request;
      return request;
    },

    fetchReferences: () => {
      if (referencesInFlight) return referencesInFlight;
      set({ isLoading: true, error: null });
      const request = reportRepository
        .listReferences()
        .then((references) => {
          set({ references, isLoading: false });
        })
        .catch((error) => {
          set({ error: getErrorMessage(error), isLoading: false });
        })
        .finally(() => {
          referencesInFlight = null;
        });
      referencesInFlight = request;
      return request;
    },

    fetchNextReportNumber: async () => {
      set({ isLoadingCode: true, error: null });
      try {
        return await reportRepository.nextReportNumber();
      } catch (error) {
        const message = getErrorMessage(error);
        set({ error: message });
        throw new Error(message);
      } finally {
        set({ isLoadingCode: false });
      }
    },

    createReport: async (payload) => {
      try {
        const report = await reportRepository.create(payload);
        set((state) => ({ reports: [report, ...state.reports] }));
        return report;
      } catch (error) {
        const message = getErrorMessage(error);
        set({ error: message });
        throw new Error(message);
      }
    },

    updateReport: async (id, payload) => {
      try {
        const updated = await reportRepository.update(id, payload);
        set((state) => ({
          reports: state.reports.map((r) => (r.id === id ? updated : r)),
        }));
        return updated;
      } catch (error) {
        const message = getErrorMessage(error);
        set({ error: message });
        throw new Error(message);
      }
    },

    deleteReport: async (id) => {
      try {
        await reportRepository.remove(id);
        set((state) => ({
          reports: state.reports.filter((r) => r.id !== id),
        }));
      } catch (error) {
        const message = getErrorMessage(error);
        set({ error: message });
        throw new Error(message);
      }
    },

    updateReportStatus: async (id, status) => {
      try {
        const updated = await reportRepository.updateStatus(id, status);
        set((state) => ({
          reports: state.reports.map((r) => (r.id === id ? updated : r)),
        }));
        return updated;
      } catch (error) {
        const message = getErrorMessage(error);
        set({ error: message });
        throw new Error(message);
      }
    },

    generateReport: async (id) => {
      try {
        const report =
          get().reports.find((item) => item.id === id) ??
          (await reportRepository.getById(id));

        const [mission, agents, histories] = await Promise.all([
          missionRepository.getById(report.mission_id),
          missionAgentRepository.listAgents(report.mission_id),
          missionHistoryRepository.listByMission(report.mission_id),
        ]);

        const publicSettings = useSettingsStore.getState().publicSettings;
        const identity = buildPdfIdentity({
          appName: getSettingString(publicSettings, SETTING_KEYS.APP_NAME),
          organizationName: getSettingString(
            publicSettings,
            SETTING_KEYS.ORGANIZATION_NAME
          ),
          organizationAddress: getSettingString(
            publicSettings,
            SETTING_KEYS.ORGANIZATION_ADDRESS
          ),
          organizationPhone: getSettingString(
            publicSettings,
            SETTING_KEYS.ORGANIZATION_PHONE
          ),
          organizationEmail: getSettingString(
            publicSettings,
            SETTING_KEYS.ORGANIZATION_EMAIL
          ),
        });

        const { blob, fileName } = await buildReportPdfFromReport({
          report,
          mission,
          agents,
          histories,
          identity,
        });

        downloadBlob(blob, fileName);
        await archiveGeneratedDocument({
          blob,
          fileName,
          entityType: 'report',
          entityId: id,
        });
      } catch (error) {
        const message = getErrorMessage(error);
        set({ error: message });
        throw new Error(message);
      }
    },

    createReportTemplate: async (payload) => {
      try {
        const template = await reportTemplateRepository.create(payload);
        set((state) => ({ reportTemplates: [...state.reportTemplates, template] }));
        return template;
      } catch (error) {
        const message = getErrorMessage(error);
        set({ error: message });
        throw new Error(message);
      }
    },

    updateReportTemplate: async (id, payload) => {
      try {
        const updated = await reportTemplateRepository.update(id, payload);
        set((state) => ({
          reportTemplates: state.reportTemplates.map((t) =>
            t.id === id ? updated : t
          ),
        }));
        return updated;
      } catch (error) {
        const message = getErrorMessage(error);
        set({ error: message });
        throw new Error(message);
      }
    },

    deleteReportTemplate: async (id) => {
      try {
        await reportTemplateRepository.remove(id);
        set((state) => ({
          reportTemplates: state.reportTemplates.filter((t) => t.id !== id),
        }));
      } catch (error) {
        const message = getErrorMessage(error);
        set({ error: message });
        throw new Error(message);
      }
    },

    clearError: () => set({ error: null }),
  };
});
