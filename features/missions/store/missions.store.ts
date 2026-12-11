import { create } from 'zustand';
import {
  missionTypeRepository,
  missionStatusRepository,
  missionRepository,
  missionAgentRepository,
  missionHistoryRepository,
  missionStaffRepository,
} from '../repositories';
import type { MissionType, CreateMissionTypePayload, UpdateMissionTypePayload } from '../types/mission-type.types';
import type { MissionStatus } from '../types/mission-status.types';
import type {
  MissionWithLabels,
  CreateMissionPayload,
  UpdateMissionPayload,
  AgentAssignmentPayload,
} from '../types/mission.types';
import type { AgentWithLabels } from '../types/mission-agent.types';
import type { HistoryWithLabels } from '../types/mission-history.types';
import type { StaffMember } from '../types/staff.types';
import type { ApiError } from '@/lib/api/client';
import { buildPdfIdentity } from '@/lib/pdf';
import { downloadBlob } from '@/lib/utils/download';
import { archiveGeneratedDocument } from '@/features/documents/lib/archive-generated-document';
import { useSettingsStore } from '@/features/settings/store/settings.store';
import {
  getSettingString,
  SETTING_KEYS,
} from '@/features/settings/types/setting.types';
import { buildMissionReportPdf } from '../pdf/mission-report';

const inflight = new Map<string, Promise<unknown>>();

function dedupe<T>(key: string, factory: () => Promise<T>): Promise<T> {
  const running = inflight.get(key);
  if (running) return running as Promise<T>;
  const runner = factory().finally(() => inflight.delete(key));
  inflight.set(key, runner);
  return runner;
}

interface MissionsState {
  missionTypes: MissionType[];
  missionStatuses: MissionStatus[];
  staff: StaffMember[];
  missions: MissionWithLabels[];
  agents: AgentWithLabels[];
  histories: HistoryWithLabels[];

  isLoading: boolean;
  isLoadingCode: boolean;
  error: ApiError | null;

  fetchMissionTypes: () => Promise<void>;
  fetchMissionStatuses: () => Promise<void>;
  fetchStaff: () => Promise<void>;
  fetchMissions: () => Promise<void>;
  fetchAgents: () => Promise<void>;
  fetchHistories: () => Promise<void>;

  fetchNextMissionNumber: () => Promise<string>;

  createMission: (payload: CreateMissionPayload, assignments?: AgentAssignmentPayload[]) => Promise<MissionWithLabels>;
  updateMission: (id: string, payload: UpdateMissionPayload, assignments?: AgentAssignmentPayload[]) => Promise<MissionWithLabels>;
  deleteMission: (id: string) => Promise<void>;
  updateMissionStatus: (id: string, statusId: string, comment?: string) => Promise<void>;
  generateMissionReport: (id: string) => Promise<void>;

  createMissionType: (payload: CreateMissionTypePayload) => Promise<MissionType>;
  updateMissionType: (id: string, payload: UpdateMissionTypePayload) => Promise<MissionType>;
  deleteMissionType: (id: string) => Promise<void>;

  clearError: () => void;
}

export const useMissionsStore = create<MissionsState>((set, get) => ({
  missionTypes: [],
  missionStatuses: [],
  staff: [],
  missions: [],
  agents: [],
  histories: [],

  isLoading: false,
  isLoadingCode: false,
  error: null,

  fetchMissionTypes: async () => {
    set({ isLoading: true, error: null });
    try {
      const missionTypes = await dedupe('mission-types', () => missionTypeRepository.listAll());
      set({ missionTypes, isLoading: false });
    } catch (error) {
      set({ error: error as ApiError, isLoading: false });
    }
  },

  fetchMissionStatuses: async () => {
    set({ isLoading: true, error: null });
    try {
      const missionStatuses = await dedupe('mission-statuses', () => missionStatusRepository.listAll());
      set({ missionStatuses, isLoading: false });
    } catch (error) {
      set({ error: error as ApiError, isLoading: false });
    }
  },

  fetchStaff: async () => {
    set({ isLoading: true, error: null });
    try {
      const staff = await dedupe('staff', () => missionStaffRepository.listAll());
      set({ staff, isLoading: false });
    } catch (error) {
      set({ error: error as ApiError, isLoading: false });
    }
  },

  fetchMissions: async () => {
    set({ isLoading: true, error: null });
    try {
      const missions = await dedupe('missions', () => missionRepository.listAll());
      set({ missions, isLoading: false });
    } catch (error) {
      set({ error: error as ApiError, isLoading: false });
    }
  },

  fetchAgents: async () => {
    set({ isLoading: true, error: null });
    try {
      const agents = await dedupe('agents', () => missionAgentRepository.listAll());
      set({ agents, isLoading: false });
    } catch (error) {
      set({ error: error as ApiError, isLoading: false });
    }
  },

  fetchHistories: async () => {
    set({ isLoading: true, error: null });
    try {
      const histories = await dedupe('histories', () => missionHistoryRepository.listAll());
      set({ histories, isLoading: false });
    } catch (error) {
      set({ error: error as ApiError, isLoading: false });
    }
  },

  fetchNextMissionNumber: async () => {
    set({ isLoadingCode: true, error: null });
    try {
      const code = await missionRepository.nextMissionNumber();
      return code;
    } catch (error) {
      const apiError = error as ApiError;
      set({ error: apiError });
      throw new Error(apiError.message);
    } finally {
      set({ isLoadingCode: false });
    }
  },

  createMission: async (payload, assignments = []) => {
    try {
      const mission = await missionRepository.create(payload);
      if (assignments.length > 0) {
        await missionAgentRepository.attachAgents(mission.id, assignments);
      }
      const agents = await missionAgentRepository.listAll();
      set((state) => ({ missions: [mission, ...state.missions], agents }));
      return mission;
    } catch (error) {
      const apiError = error as ApiError;
      set({ error: apiError });
      throw new Error(apiError.message);
    }
  },

  updateMission: async (id, payload, assignments = []) => {
    try {
      const updated = await missionRepository.update(id, payload);
      const existing = await missionAgentRepository.listAgents(id);
      const desired = new Set(assignments.map((a) => a.user_id));
      await Promise.all(
        existing
          .filter((a) => !desired.has(a.user_id))
          .map((a) => missionAgentRepository.detachAgent(id, a.user_id)),
      );
      const toAdd = assignments.filter((a) => !existing.some((e) => e.user_id === a.user_id));
      if (toAdd.length > 0) {
        await missionAgentRepository.attachAgents(id, toAdd);
      }
      const agents = await missionAgentRepository.listAll();
      set((state) => ({
        missions: state.missions.map((m) => (m.id === id ? updated : m)),
        agents,
      }));
      return updated;
    } catch (error) {
      const apiError = error as ApiError;
      set({ error: apiError });
      throw new Error(apiError.message);
    }
  },

  deleteMission: async (id) => {
    try {
      await missionRepository.remove(id);
      set((state) => ({
        missions: state.missions.filter((m) => m.id !== id),
        agents: state.agents.filter((a) => a.mission_id !== id),
        histories: state.histories.filter((h) => h.mission_id !== id),
      }));
    } catch (error) {
      const apiError = error as ApiError;
      set({ error: apiError });
      throw new Error(apiError.message);
    }
  },

  updateMissionStatus: async (id, statusId, comment) => {
    try {
      const result = await missionRepository.changeStatus(id, statusId, comment);
      set((state) => ({
        missions: state.missions.map((m) => (m.id === id ? result.mission : m)),
        histories: [result.history, ...state.histories],
      }));
    } catch (error) {
      const apiError = error as ApiError;
      set({ error: apiError });
      throw new Error(apiError.message);
    }
  },

  generateMissionReport: async (id) => {
    try {
      const [mission, agents, histories] = await Promise.all([
        missionRepository.getById(id),
        missionAgentRepository.listAgents(id),
        missionHistoryRepository.listByMission(id),
      ]);

      const publicSettings = useSettingsStore.getState().publicSettings;

      const identity = buildPdfIdentity({
        appName: getSettingString(
          publicSettings,
          SETTING_KEYS.APP_NAME
        ),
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

      const { blob, fileName } = await buildMissionReportPdf({
        mission,
        agents,
        histories,
        identity,
      });

      downloadBlob(blob, fileName);
      await archiveGeneratedDocument({
        blob,
        fileName,
        entityType: 'mission',
        entityId: id,
      });
    } catch (error) {
      const apiError = error as ApiError;
      set({
        error:
          apiError && typeof apiError.message === 'string'
            ? apiError
            : { message: (error as Error)?.message ?? 'Erreur inconnue' },
      });
      throw error;
    }
  },

  createMissionType: async (payload) => {
    try {
      const type = await missionTypeRepository.create(payload);
      set((state) => ({ missionTypes: [...state.missionTypes, type] }));
      return type;
    } catch (error) {
      const apiError = error as ApiError;
      set({ error: apiError });
      throw new Error(apiError.message);
    }
  },

  updateMissionType: async (id, payload) => {
    try {
      const updated = await missionTypeRepository.update(id, payload);
      set((state) => ({
        missionTypes: state.missionTypes.map((t) => (t.id === id ? updated : t)),
      }));
      return updated;
    } catch (error) {
      const apiError = error as ApiError;
      set({ error: apiError });
      throw new Error(apiError.message);
    }
  },

  deleteMissionType: async (id) => {
    try {
      await missionTypeRepository.remove(id);
      set((state) => ({ missionTypes: state.missionTypes.filter((t) => t.id !== id) }));
    } catch (error) {
      const apiError = error as ApiError;
      set({ error: apiError });
      throw new Error(apiError.message);
    }
  },

  clearError: () => set({ error: null }),
}));