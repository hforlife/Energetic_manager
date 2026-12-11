import { create } from 'zustand';
import {
  inspectionResultRepository,
  inspectionRepository,
} from '../repositories';
import type { InspectionReferences } from '../repositories/inspection.repository';
import type { InspectionResult } from '../types/inspection-result.types';
import type {
  InspectionWithLabels,
  CreateInspectionPayload,
  UpdateInspectionPayload,
} from '../types/inspection.types';
import type { CreateInspectionItemPayload } from '../types/inspection-item.types';
import { buildPdfIdentity } from '@/lib/pdf';
import { downloadBlob } from '@/lib/utils/download';
import { archiveGeneratedDocument } from '@/features/documents/lib/archive-generated-document';
import { useSettingsStore } from '@/features/settings/store/settings.store';
import {
  getSettingString,
  SETTING_KEYS,
} from '@/features/settings/types/setting.types';
import { buildInspectionPdf } from '../pdf/inspection-pdf';
import type { ApiError } from '@/lib/api/client';

const inflight = new Map<string, Promise<unknown>>();

function dedupe<T>(key: string, factory: () => Promise<T>): Promise<T> {
  const running = inflight.get(key);
  if (running) return running as Promise<T>;
  const runner = factory().finally(() => inflight.delete(key));
  inflight.set(key, runner);
  return runner;
}

interface InspectionsState {
  inspectionResults: InspectionResult[];
  references: InspectionReferences | null;
  inspections: InspectionWithLabels[];

  isLoading: boolean;
  isLoadingCode: boolean;
  error: ApiError | null;

  fetchInspectionResults: () => Promise<void>;
  fetchReferences: () => Promise<void>;
  fetchInspections: () => Promise<void>;

  fetchNextInspectionNumber: () => Promise<string>;

  createInspection: (
    payload: CreateInspectionPayload,
    items: CreateInspectionItemPayload[],
    incidentIds: string[]
  ) => Promise<InspectionWithLabels>;

  updateInspection: (
    id: string,
    payload: UpdateInspectionPayload,
    items: CreateInspectionItemPayload[],
    incidentIds: string[]
  ) => Promise<InspectionWithLabels>;

  deleteInspection: (id: string) => Promise<void>;
  generateInspectionReport: (id: string) => Promise<void>;

  clearError: () => void;
}

export const useInspectionsStore = create<InspectionsState>((set) => ({
  inspectionResults: [],
  references: null,
  inspections: [],

  isLoading: false,
  isLoadingCode: false,
  error: null,

  fetchInspectionResults: async () => {
    set({ isLoading: true, error: null });
    try {
      const inspectionResults = await dedupe('inspection-results', () => inspectionResultRepository.listAll());
      set({ inspectionResults, isLoading: false });
    } catch (error) {
      set({ error: error as ApiError, isLoading: false });
    }
  },

  fetchReferences: async () => {
    set({ isLoading: true, error: null });
    try {
      const references = await dedupe('inspection-references', () => inspectionRepository.listReferences());
      set({ references, isLoading: false });
    } catch (error) {
      set({ error: error as ApiError, isLoading: false });
    }
  },

  fetchInspections: async () => {
    set({ isLoading: true, error: null });
    try {
      const inspections = await dedupe('inspections', () => inspectionRepository.listAll());
      set({ inspections, isLoading: false });
    } catch (error) {
      set({ error: error as ApiError, isLoading: false });
    }
  },

  fetchNextInspectionNumber: async () => {
    set({ isLoadingCode: true, error: null });
    try {
      const code = await inspectionRepository.nextInspectionNumber();
      return code;
    } catch (error) {
      const apiError = error as ApiError;
      set({ error: apiError });
      throw new Error(apiError.message);
    } finally {
      set({ isLoadingCode: false });
    }
  },

  createInspection: async (payload, items, incidentIds) => {
    try {
      const inspection = await inspectionRepository.create(payload, items, incidentIds);
      set((state) => ({ inspections: [inspection, ...state.inspections] }));
      return inspection;
    } catch (error) {
      const apiError = error as ApiError;
      set({ error: apiError });
      throw new Error(apiError.message);
    }
  },

  updateInspection: async (id, payload, items, incidentIds) => {
    try {
      const updated = await inspectionRepository.update(id, payload, items, incidentIds);
      set((state) => ({
        inspections: state.inspections.map((i) => (i.id === id ? updated : i)),
      }));
      return updated;
    } catch (error) {
      const apiError = error as ApiError;
      set({ error: apiError });
      throw new Error(apiError.message);
    }
  },

  deleteInspection: async (id) => {
    try {
      await inspectionRepository.remove(id);
      set((state) => ({
        inspections: state.inspections.filter((i) => i.id !== id),
      }));
    } catch (error) {
      const apiError = error as ApiError;
      set({ error: apiError });
      throw new Error(apiError.message);
    }
  },

  generateInspectionReport: async (id) => {
    try {
      const inspection = await inspectionRepository.getById(id);

      const publicSettings = useSettingsStore.getState().publicSettings;
      const identity = buildPdfIdentity({
        appName: getSettingString(publicSettings, SETTING_KEYS.APP_NAME),
        organizationName: getSettingString(publicSettings, SETTING_KEYS.ORGANIZATION_NAME),
        organizationAddress: getSettingString(publicSettings, SETTING_KEYS.ORGANIZATION_ADDRESS),
        organizationPhone: getSettingString(publicSettings, SETTING_KEYS.ORGANIZATION_PHONE),
        organizationEmail: getSettingString(publicSettings, SETTING_KEYS.ORGANIZATION_EMAIL),
      });

      const { blob, fileName } = await buildInspectionPdf({
        inspection,
        items: inspection.items ?? [],
        identity,
      });
      downloadBlob(blob, fileName);
      await archiveGeneratedDocument({
        blob,
        fileName,
        entityType: 'inspection',
        entityId: id,
      });
    } catch (error) {
      const apiError = error as ApiError;
      set({ error: apiError });
      throw new Error(apiError.message);
    }
  },

  clearError: () => set({ error: null }),
}));