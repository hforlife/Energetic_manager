import { create } from 'zustand';
import {
  meterTypeRepository,
  meterRepository,
  meterReadingRepository,
  meterChangeRepository,
} from '../repositories';
import type {
  MeterType,
  CreateMeterTypePayload,
  UpdateMeterTypePayload,
} from '../types/meter-type.types';
import type {
  MeterWithType,
  CreateMeterPayload,
  UpdateMeterPayload,
} from '../types/meter.types';
import type { ReadingWithLabels } from '../types/meter-reading.types';
import type { ChangeWithLabels } from '../types/meter-change.types';
import { buildPdfIdentity } from '@/lib/pdf';
import { downloadBlob } from '@/lib/utils/download';
import { archiveGeneratedDocument } from '@/features/documents/lib/archive-generated-document';
import { useSettingsStore } from '@/features/settings/store/settings.store';
import {
  getSettingString,
  SETTING_KEYS,
} from '@/features/settings/types/setting.types';
import { buildMeterPdf } from '../pdf/meter-pdf';
import type { ApiError } from '@/lib/api/client';

interface MetersState {
  meterTypes: MeterType[];
  meters: MeterWithType[];
  readings: ReadingWithLabels[];
  changes: ChangeWithLabels[];

  isLoading: boolean;
  isLoadingCode: boolean;
  error: ApiError | null;

  fetchMeterTypes: () => Promise<void>;
  fetchMeters: () => Promise<void>;
  fetchReadings: () => Promise<void>;
  fetchChanges: () => Promise<void>;

  fetchNextMeterNumber: () => Promise<string>;

  createMeterType: (payload: CreateMeterTypePayload) => Promise<MeterType>;
  updateMeterType: (id: string, payload: UpdateMeterTypePayload) => Promise<MeterType>;
  deleteMeterType: (id: string) => Promise<void>;

  createMeter: (payload: CreateMeterPayload) => Promise<MeterWithType>;
  updateMeter: (id: string, payload: UpdateMeterPayload) => Promise<MeterWithType>;
  deleteMeter: (id: string) => Promise<void>;
  generateMeterReport: (id: string) => Promise<void>;

  clearError: () => void;
}

export const useMetersStore = create<MetersState>((set) => ({
  meterTypes: [],
  meters: [],
  readings: [],
  changes: [],

  isLoading: false,
  isLoadingCode: false,
  error: null,

  fetchMeterTypes: async () => {
    set({ isLoading: true, error: null });
    try {
      const meterTypes = await meterTypeRepository.listAll();
      set({ meterTypes, isLoading: false });
    } catch (error) {
      set({ error: error as ApiError, isLoading: false });
    }
  },

  fetchMeters: async () => {
    set({ isLoading: true, error: null });
    try {
      const meters = await meterRepository.listAll();
      set({ meters, isLoading: false });
    } catch (error) {
      set({ error: error as ApiError, isLoading: false });
    }
  },

  fetchReadings: async () => {
    set({ isLoading: true, error: null });
    try {
      const readings = await meterReadingRepository.listAll();
      set({ readings, isLoading: false });
    } catch (error) {
      set({ error: error as ApiError, isLoading: false });
    }
  },

  fetchChanges: async () => {
    set({ isLoading: true, error: null });
    try {
      const changes = await meterChangeRepository.listAll();
      set({ changes, isLoading: false });
    } catch (error) {
      set({ error: error as ApiError, isLoading: false });
    }
  },

  fetchNextMeterNumber: async () => {
    set({ isLoadingCode: true, error: null });
    try {
      const code = await meterRepository.nextMeterNumber();
      return code;
    } catch (error) {
      set({ error: error as ApiError });
      throw error;
    } finally {
      set({ isLoadingCode: false });
    }
  },

  createMeterType: async (payload) => {
    const type = await meterTypeRepository.create(payload);
    set((state) => ({ meterTypes: [...state.meterTypes, type] }));
    return type;
  },

  updateMeterType: async (id, payload) => {
    const updated = await meterTypeRepository.update(id, payload);
    set((state) => ({
      meterTypes: state.meterTypes.map((t) => (t.id === id ? updated : t)),
    }));
    return updated;
  },

  deleteMeterType: async (id) => {
    await meterTypeRepository.remove(id);
    set((state) => ({ meterTypes: state.meterTypes.filter((t) => t.id !== id) }));
  },

  createMeter: async (payload) => {
    const meter = await meterRepository.create(payload);
    set((state) => ({ meters: [...state.meters, meter] }));
    return meter;
  },

  updateMeter: async (id, payload) => {
    const updated = await meterRepository.update(id, payload);
    set((state) => ({
      meters: state.meters.map((m) => (m.id === id ? updated : m)),
    }));
    return updated;
  },

  deleteMeter: async (id) => {
    await meterRepository.remove(id);
    set((state) => ({ meters: state.meters.filter((m) => m.id !== id) }));
  },

  generateMeterReport: async (id) => {
    try {
      const meter = await meterRepository.getById(id);

      const publicSettings = useSettingsStore.getState().publicSettings;
      const identity = buildPdfIdentity({
        appName: getSettingString(publicSettings, SETTING_KEYS.APP_NAME),
        organizationName: getSettingString(publicSettings, SETTING_KEYS.ORGANIZATION_NAME),
        organizationAddress: getSettingString(publicSettings, SETTING_KEYS.ORGANIZATION_ADDRESS),
        organizationPhone: getSettingString(publicSettings, SETTING_KEYS.ORGANIZATION_PHONE),
        organizationEmail: getSettingString(publicSettings, SETTING_KEYS.ORGANIZATION_EMAIL),
      });

      const { blob, fileName } = await buildMeterPdf({
        meter,
        identity,
      });
      downloadBlob(blob, fileName);
      await archiveGeneratedDocument({
        blob,
        fileName,
        entityType: 'meter',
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