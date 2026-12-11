import { create } from 'zustand';
import { subscriberRepository } from '../repositories';
import type { SubscriberWithAddresses, CreateSubscriberPayload, UpdateSubscriberPayload } from '../types/subscriber.types';
import { buildPdfIdentity } from '@/lib/pdf';
import { downloadBlob } from '@/lib/utils/download';
import { archiveGeneratedDocument } from '@/features/documents/lib/archive-generated-document';
import { useSettingsStore } from '@/features/settings/store/settings.store';
import {
  getSettingString,
  SETTING_KEYS,
} from '@/features/settings/types/setting.types';
import { buildSubscriberPdf } from '../pdf/subscriber-pdf';
import type { ApiError } from '@/lib/api/client';

interface SubscribersState {
  subscribers: SubscriberWithAddresses[];
  isLoading: boolean;
  error: ApiError | null;
  isLoadingCode: boolean;

  fetchSubscribers: () => Promise<void>;
  fetchNextSubscriberNumber: () => Promise<string>;
  createSubscriber: (payload: CreateSubscriberPayload) => Promise<SubscriberWithAddresses>;
  updateSubscriber: (id: string, payload: UpdateSubscriberPayload) => Promise<SubscriberWithAddresses>;
  attachSubscriberAddress: (subscriberId: string, addressId: string) => Promise<SubscriberWithAddresses>;
  deleteSubscriber: (id: string) => Promise<void>;
  generateSubscriberReport: (id: string) => Promise<void>;
  clearError: () => void;
}

export const useSubscribersStore = create<SubscribersState>((set) => ({
  subscribers: [],
  isLoading: false,
  error: null,
  isLoadingCode: false,

  fetchSubscribers: async () => {
    set({ isLoading: true, error: null });
    try {
      const subscribers = await subscriberRepository.listAll();
      set({ subscribers, isLoading: false });
    } catch (error) {
      set({ error: error as ApiError, isLoading: false });
    }
  },

  fetchNextSubscriberNumber: async () => {
    set({ isLoadingCode: true });
    try {
      const code = await subscriberRepository.nextSubscriberNumber();
      set({ isLoadingCode: false });
      return code;
    } catch {
      set({ isLoadingCode: false });
      return '';
    }
  },

  createSubscriber: async (payload) => {
    const sub = await subscriberRepository.create(payload);
    set((state) => ({ subscribers: [...state.subscribers, sub] }));
    return sub;
  },

  updateSubscriber: async (id, payload) => {
    const updated = await subscriberRepository.update(id, payload);
    set((state) => ({
      subscribers: state.subscribers.map((s) => (s.id === id ? updated : s)),
    }));
    return updated;
  },

  attachSubscriberAddress: async (subscriberId, addressId) => {
    const updated = await subscriberRepository.attachAddress(subscriberId, addressId);
    set((state) => ({
      subscribers: state.subscribers.map((s) => (s.id === subscriberId ? updated : s)),
    }));
    return updated;
  },

  deleteSubscriber: async (id) => {
    await subscriberRepository.remove(id);
    set((state) => ({ subscribers: state.subscribers.filter((s) => s.id !== id) }));
  },

  generateSubscriberReport: async (id) => {
    try {
      const subscriber = await subscriberRepository.getById(id);

      const publicSettings = useSettingsStore.getState().publicSettings;
      const identity = buildPdfIdentity({
        appName: getSettingString(publicSettings, SETTING_KEYS.APP_NAME),
        organizationName: getSettingString(publicSettings, SETTING_KEYS.ORGANIZATION_NAME),
        organizationAddress: getSettingString(publicSettings, SETTING_KEYS.ORGANIZATION_ADDRESS),
        organizationPhone: getSettingString(publicSettings, SETTING_KEYS.ORGANIZATION_PHONE),
        organizationEmail: getSettingString(publicSettings, SETTING_KEYS.ORGANIZATION_EMAIL),
      });

      const { blob, fileName } = await buildSubscriberPdf({
        subscriber,
        identity,
      });
      downloadBlob(blob, fileName);
      await archiveGeneratedDocument({
        blob,
        fileName,
        entityType: 'subscriber',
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
