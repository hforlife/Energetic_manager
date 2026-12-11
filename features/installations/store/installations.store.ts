import { create } from 'zustand';
import { installationRepository } from '../repositories';
import type {
  InstallationWithRelations,
  CreateInstallationPayload,
  UpdateInstallationPayload,
} from '../types/installation.types';
import type { ApiError } from '@/lib/api/client';
import { buildPdfIdentity } from '@/lib/pdf';
import { downloadBlob } from '@/lib/utils/download';
import { archiveGeneratedDocument } from '@/features/documents/lib/archive-generated-document';
import { useSettingsStore } from '@/features/settings/store/settings.store';
import {
  getSettingString,
  SETTING_KEYS,
} from '@/features/settings/types/setting.types';
import { buildInstallationPdf } from '../pdf/installation-pdf';

interface InstallationsState {
  installations: InstallationWithRelations[];

  isLoading: boolean;
  isLoadingCode: boolean;
  error: ApiError | null;

  fetchInstallations: () => Promise<void>;
  fetchNextInstallationNumber: () => Promise<string>;

  createInstallation: (payload: CreateInstallationPayload) => Promise<InstallationWithRelations>;
  updateInstallation: (id: string, payload: UpdateInstallationPayload) => Promise<InstallationWithRelations>;
  deleteInstallation: (id: string) => Promise<void>;
  generateInstallationReport: (id: string) => Promise<void>;

  clearError: () => void;
}

export const useInstallationsStore = create<InstallationsState>((set) => ({
  installations: [],

  isLoading: false,
  isLoadingCode: false,
  error: null,

  fetchInstallations: async () => {
    set({ isLoading: true, error: null });
    try {
      const installations = await installationRepository.listAll();
      set({ installations, isLoading: false });
    } catch (error) {
      set({ error: error as ApiError, isLoading: false });
    }
  },

  fetchNextInstallationNumber: async () => {
    set({ isLoadingCode: true });
    try {
      const code = await installationRepository.nextInstallationNumber();
      set({ isLoadingCode: false });
      return code;
    } catch {
      set({ isLoadingCode: false });
      return '';
    }
  },

  createInstallation: async (payload) => {
    const installation = await installationRepository.create(payload);
    set((state) => ({ installations: [...state.installations, installation] }));
    return installation;
  },

  updateInstallation: async (id, payload) => {
    const updated = await installationRepository.update(id, payload);
    set((state) => ({
      installations: state.installations.map((i) => (i.id === id ? updated : i)),
    }));
    return updated;
  },

  deleteInstallation: async (id) => {
    await installationRepository.remove(id);
    set((state) => ({
      installations: state.installations.filter((i) => i.id !== id),
    }));
  },

  generateInstallationReport: async (id) => {
    try {
      const installation = await installationRepository.getById(id);

      const publicSettings = useSettingsStore.getState().publicSettings;
      const identity = buildPdfIdentity({
        appName: getSettingString(publicSettings, SETTING_KEYS.APP_NAME),
        organizationName: getSettingString(publicSettings, SETTING_KEYS.ORGANIZATION_NAME),
        organizationAddress: getSettingString(publicSettings, SETTING_KEYS.ORGANIZATION_ADDRESS),
        organizationPhone: getSettingString(publicSettings, SETTING_KEYS.ORGANIZATION_PHONE),
        organizationEmail: getSettingString(publicSettings, SETTING_KEYS.ORGANIZATION_EMAIL),
      });

      const { blob, fileName } = await buildInstallationPdf({
        installation,
        identity,
      });
      downloadBlob(blob, fileName);
      await archiveGeneratedDocument({
        blob,
        fileName,
        entityType: 'installation',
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