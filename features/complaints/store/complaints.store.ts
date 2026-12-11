import { create } from 'zustand';
import {
  complaintCategoryRepository,
  complaintStatusRepository,
  complaintRepository,
  complaintStaffRepository,
} from '../repositories';
import type { ComplaintCategory, CreateComplaintCategoryPayload, UpdateComplaintCategoryPayload } from '../types/complaint-category.types';
import type { ComplaintStatus } from '../types/complaint-status.types';
import type {
  ComplaintWithLabels,
  CreateComplaintPayload,
  UpdateComplaintPayload,
} from '../types/complaint.types';
import type { StaffMember } from '../types/staff.types';
import { buildPdfIdentity } from '@/lib/pdf';
import { downloadBlob } from '@/lib/utils/download';
import { archiveGeneratedDocument } from '@/features/documents/lib/archive-generated-document';
import { useSettingsStore } from '@/features/settings/store/settings.store';
import {
  getSettingString,
  SETTING_KEYS,
} from '@/features/settings/types/setting.types';
import { buildComplaintPdf } from '../pdf/complaint-pdf';
import type { ApiError } from '@/lib/api/client';

const inflight = new Map<string, Promise<unknown>>();

function dedupe<T>(key: string, factory: () => Promise<T>): Promise<T> {
  const running = inflight.get(key);
  if (running) return running as Promise<T>;
  const runner = factory().finally(() => inflight.delete(key));
  inflight.set(key, runner);
  return runner;
}

interface ComplaintsState {
  complaintCategories: ComplaintCategory[];
  complaintStatuses: ComplaintStatus[];
  staff: StaffMember[];
  complaints: ComplaintWithLabels[];

  isLoading: boolean;
  isLoadingCode: boolean;
  nextComplaintNumber: string | null;
  error: ApiError | null;

  fetchComplaintCategories: () => Promise<void>;
  fetchComplaintStatuses: () => Promise<void>;
  fetchStaff: () => Promise<void>;
  fetchComplaints: () => Promise<void>;

  fetchNextComplaintNumber: () => Promise<string>;

  createComplaint: (payload: CreateComplaintPayload) => Promise<ComplaintWithLabels>;
  updateComplaint: (id: string, payload: UpdateComplaintPayload) => Promise<ComplaintWithLabels>;
  deleteComplaint: (id: string) => Promise<void>;
  updateComplaintStatus: (id: string, statusId: string) => Promise<void>;
  generateComplaintReport: (id: string) => Promise<void>;

  createComplaintCategory: (payload: CreateComplaintCategoryPayload) => Promise<ComplaintCategory>;
  updateComplaintCategory: (id: string, payload: UpdateComplaintCategoryPayload) => Promise<ComplaintCategory>;
  deleteComplaintCategory: (id: string) => Promise<void>;

  clearError: () => void;
}

export const useComplaintsStore = create<ComplaintsState>((set) => ({
  complaintCategories: [],
  complaintStatuses: [],
  staff: [],
  complaints: [],

  isLoading: false,
  isLoadingCode: false,
  nextComplaintNumber: null,
  error: null,

  fetchComplaintCategories: async () => {
    set({ isLoading: true, error: null });
    try {
      const complaintCategories = await dedupe('complaint-categories', () => complaintCategoryRepository.listAll());
      set({ complaintCategories, isLoading: false });
    } catch (error) {
      set({ error: error as ApiError, isLoading: false });
    }
  },

  fetchComplaintStatuses: async () => {
    set({ isLoading: true, error: null });
    try {
      const complaintStatuses = await dedupe('complaint-statuses', () => complaintStatusRepository.listAll());
      set({ complaintStatuses, isLoading: false });
    } catch (error) {
      set({ error: error as ApiError, isLoading: false });
    }
  },

  fetchStaff: async () => {
    set({ isLoading: true, error: null });
    try {
      const staff = await dedupe('complaint-staff', () => complaintStaffRepository.listAll());
      set({ staff, isLoading: false });
    } catch (error) {
      set({ error: error as ApiError, isLoading: false });
    }
  },

  fetchComplaints: async () => {
    set({ isLoading: true, error: null });
    try {
      const complaints = await dedupe('complaints', () => complaintRepository.listAll());
      set({ complaints, isLoading: false });
    } catch (error) {
      set({ error: error as ApiError, isLoading: false });
    }
  },

  fetchNextComplaintNumber: async () => {
    set({ isLoadingCode: true, error: null });
    try {
      const nextComplaintNumber = await complaintRepository.nextComplaintNumber();
      set({ nextComplaintNumber });
      return nextComplaintNumber;
    } catch (error) {
      const apiError = error as ApiError;
      set({ error: apiError });
      throw new Error(apiError.message);
    } finally {
      set({ isLoadingCode: false });
    }
  },

  createComplaint: async (payload) => {
    try {
      const complaint = await complaintRepository.create(payload);
      set((state) => ({ complaints: [complaint, ...state.complaints] }));
      return complaint;
    } catch (error) {
      const apiError = error as ApiError;
      set({ error: apiError });
      throw new Error(apiError.message);
    }
  },

  updateComplaint: async (id, payload) => {
    try {
      const updated = await complaintRepository.update(id, payload);
      set((state) => ({
        complaints: state.complaints.map((c) => (c.id === id ? updated : c)),
      }));
      return updated;
    } catch (error) {
      const apiError = error as ApiError;
      set({ error: apiError });
      throw new Error(apiError.message);
    }
  },

  deleteComplaint: async (id) => {
    try {
      await complaintRepository.remove(id);
      set((state) => ({
        complaints: state.complaints.filter((c) => c.id !== id),
      }));
    } catch (error) {
      const apiError = error as ApiError;
      set({ error: apiError });
      throw new Error(apiError.message);
    }
  },

  updateComplaintStatus: async (id, statusId) => {
    try {
      const updated = await complaintRepository.changeStatus(id, statusId);
      set((state) => ({
        complaints: state.complaints.map((c) => (c.id === id ? updated : c)),
      }));
    } catch (error) {
      const apiError = error as ApiError;
      set({ error: apiError });
      throw new Error(apiError.message);
    }
  },

  generateComplaintReport: async (id) => {
    try {
      const complaint = await complaintRepository.getById(id);

      const publicSettings = useSettingsStore.getState().publicSettings;
      const identity = buildPdfIdentity({
        appName: getSettingString(publicSettings, SETTING_KEYS.APP_NAME),
        organizationName: getSettingString(publicSettings, SETTING_KEYS.ORGANIZATION_NAME),
        organizationAddress: getSettingString(publicSettings, SETTING_KEYS.ORGANIZATION_ADDRESS),
        organizationPhone: getSettingString(publicSettings, SETTING_KEYS.ORGANIZATION_PHONE),
        organizationEmail: getSettingString(publicSettings, SETTING_KEYS.ORGANIZATION_EMAIL),
      });

      const { blob, fileName } = await buildComplaintPdf({
        complaint,
        identity,
      });
      downloadBlob(blob, fileName);
      await archiveGeneratedDocument({
        blob,
        fileName,
        entityType: 'complaint',
        entityId: id,
      });
    } catch (error) {
      const apiError = error as ApiError;
      set({ error: apiError });
      throw new Error(apiError.message);
    }
  },

  createComplaintCategory: async (payload) => {
    try {
      const category = await complaintCategoryRepository.create(payload);
      set((state) => ({ complaintCategories: [...state.complaintCategories, category] }));
      return category;
    } catch (error) {
      const apiError = error as ApiError;
      set({ error: apiError });
      throw new Error(apiError.message);
    }
  },

  updateComplaintCategory: async (id, payload) => {
    try {
      const updated = await complaintCategoryRepository.update(id, payload);
      set((state) => ({
        complaintCategories: state.complaintCategories.map((c) => (c.id === id ? updated : c)),
      }));
      return updated;
    } catch (error) {
      const apiError = error as ApiError;
      set({ error: apiError });
      throw new Error(apiError.message);
    }
  },

  deleteComplaintCategory: async (id) => {
    try {
      await complaintCategoryRepository.remove(id);
      set((state) => ({ complaintCategories: state.complaintCategories.filter((c) => c.id !== id) }));
    } catch (error) {
      const apiError = error as ApiError;
      set({ error: apiError });
      throw new Error(apiError.message);
    }
  },

  clearError: () => set({ error: null }),
}));