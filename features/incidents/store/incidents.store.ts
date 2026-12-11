import { create } from 'zustand';
import {
  incidentTypeRepository,
  incidentStatusRepository,
  incidentRepository,
  incidentHistoryRepository,
} from '../repositories';
import type { IncidentType, CreateIncidentTypePayload, UpdateIncidentTypePayload } from '../types/incident-type.types';
import type { IncidentStatus } from '../types/incident-status.types';
import type {
  IncidentWithLabels,
  CreateIncidentPayload,
  UpdateIncidentPayload,
} from '../types/incident.types';
import type { IncidentHistoryWithLabels } from '../types/incident-history.types';
import { buildPdfIdentity } from '@/lib/pdf';
import { downloadBlob } from '@/lib/utils/download';
import { archiveGeneratedDocument } from '@/features/documents/lib/archive-generated-document';
import { useSettingsStore } from '@/features/settings/store/settings.store';
import {
  getSettingString,
  SETTING_KEYS,
} from '@/features/settings/types/setting.types';
import { buildIncidentPdf } from '../pdf/incident-pdf';

interface IncidentsState {
  incidentTypes: IncidentType[];
  incidentStatuses: IncidentStatus[];
  incidents: IncidentWithLabels[];
  histories: IncidentHistoryWithLabels[];

  isLoading: boolean;
  error: string | null;

  fetchIncidentTypes: () => Promise<void>;
  fetchIncidentStatuses: () => Promise<void>;
  fetchIncidents: () => Promise<void>;
  fetchHistories: () => Promise<void>;

  createIncident: (payload: CreateIncidentPayload) => Promise<IncidentWithLabels>;
  updateIncident: (id: string, payload: UpdateIncidentPayload) => Promise<IncidentWithLabels>;
  deleteIncident: (id: string) => Promise<void>;
  updateIncidentStatus: (id: string, statusId: string, comment?: string) => Promise<void>;
  generateIncidentReport: (id: string) => Promise<void>;

  createIncidentType: (payload: CreateIncidentTypePayload) => Promise<IncidentType>;
  updateIncidentType: (id: string, payload: UpdateIncidentTypePayload) => Promise<IncidentType>;
  deleteIncidentType: (id: string) => Promise<void>;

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

export const useIncidentsStore = create<IncidentsState>((set) => {
  let typesInFlight: Promise<void> | null = null;
  let statusesInFlight: Promise<void> | null = null;
  let incidentsInFlight: Promise<void> | null = null;
  let historiesInFlight: Promise<void> | null = null;

  return {
    incidentTypes: [],
    incidentStatuses: [],
    incidents: [],
    histories: [],

    isLoading: false,
    error: null,

    fetchIncidentTypes: () => {
      if (typesInFlight) return typesInFlight;
      set({ isLoading: true, error: null });
      const request = incidentTypeRepository
        .listAll()
        .then((incidentTypes) => {
          set({ incidentTypes, isLoading: false });
        })
        .catch((error) => {
          set({ error: getErrorMessage(error), isLoading: false });
        })
        .finally(() => {
          typesInFlight = null;
        });
      typesInFlight = request;
      return request;
    },

    fetchIncidentStatuses: () => {
      if (statusesInFlight) return statusesInFlight;
      set({ isLoading: true, error: null });
      const request = incidentStatusRepository
        .listAll()
        .then((incidentStatuses) => {
          set({ incidentStatuses, isLoading: false });
        })
        .catch((error) => {
          set({ error: getErrorMessage(error), isLoading: false });
        })
        .finally(() => {
          statusesInFlight = null;
        });
      statusesInFlight = request;
      return request;
    },

    fetchIncidents: () => {
      if (incidentsInFlight) return incidentsInFlight;
      set({ isLoading: true, error: null });
      const request = incidentRepository
        .listAll()
        .then((incidents) => {
          set({ incidents, isLoading: false });
        })
        .catch((error) => {
          set({ error: getErrorMessage(error), isLoading: false });
        })
        .finally(() => {
          incidentsInFlight = null;
        });
      incidentsInFlight = request;
      return request;
    },

    fetchHistories: () => {
      if (historiesInFlight) return historiesInFlight;
      set({ isLoading: true, error: null });
      const request = incidentHistoryRepository
        .listAll()
        .then((histories) => {
          set({ histories, isLoading: false });
        })
        .catch((error) => {
          set({ error: getErrorMessage(error), isLoading: false });
        })
        .finally(() => {
          historiesInFlight = null;
        });
      historiesInFlight = request;
      return request;
    },

    createIncident: async (payload) => {
      try {
        const { incident } = await incidentRepository.create(payload);
        set((state) => ({ incidents: [incident, ...state.incidents] }));
        void incidentHistoryRepository
          .listAll()
          .then((histories) => set({ histories }))
          .catch(() => undefined);
        return incident;
      } catch (error) {
        const message = getErrorMessage(error);
        set({ error: message });
        throw new Error(message);
      }
    },

    updateIncident: async (id, payload) => {
      try {
        const updated = await incidentRepository.update(id, payload);
        set((state) => ({
          incidents: state.incidents.map((i) => (i.id === id ? updated : i)),
        }));
        return updated;
      } catch (error) {
        const message = getErrorMessage(error);
        set({ error: message });
        throw new Error(message);
      }
    },

    deleteIncident: async (id) => {
      try {
        await incidentRepository.remove(id);
        set((state) => ({
          incidents: state.incidents.filter((i) => i.id !== id),
          histories: state.histories.filter((h) => h.incident_id !== id),
        }));
      } catch (error) {
        const message = getErrorMessage(error);
        set({ error: message });
        throw new Error(message);
      }
    },

    updateIncidentStatus: async (id, statusId, comment) => {
      try {
        const updated = await incidentRepository.updateStatus(id, statusId, comment);
        const histories = await incidentHistoryRepository.listAll();
        set((state) => ({
          incidents: state.incidents.map((i) => (i.id === id ? updated : i)),
          histories,
        }));
      } catch (error) {
        const message = getErrorMessage(error);
        set({ error: message });
        throw new Error(message);
      }
    },

    generateIncidentReport: async (id) => {
      try {
        const incident = await incidentRepository.getById(id);
        const histories = (await incidentHistoryRepository.listAll()).filter(
          (history) => history.incident_id === id
        );

        const publicSettings = useSettingsStore.getState().publicSettings;
        const identity = buildPdfIdentity({
          appName: getSettingString(publicSettings, SETTING_KEYS.APP_NAME),
          organizationName: getSettingString(publicSettings, SETTING_KEYS.ORGANIZATION_NAME),
          organizationAddress: getSettingString(publicSettings, SETTING_KEYS.ORGANIZATION_ADDRESS),
          organizationPhone: getSettingString(publicSettings, SETTING_KEYS.ORGANIZATION_PHONE),
          organizationEmail: getSettingString(publicSettings, SETTING_KEYS.ORGANIZATION_EMAIL),
        });

        const { blob, fileName } = await buildIncidentPdf({
          incident,
          histories,
          identity,
        });
        downloadBlob(blob, fileName);
        await archiveGeneratedDocument({
          blob,
          fileName,
          entityType: 'incident',
          entityId: id,
        });
      } catch (error) {
        const message = getErrorMessage(error);
        set({ error: message });
        throw new Error(message);
      }
    },

    createIncidentType: async (payload) => {
      try {
        const type = await incidentTypeRepository.create(payload);
        set((state) => ({ incidentTypes: [...state.incidentTypes, type] }));
        return type;
      } catch (error) {
        const message = getErrorMessage(error);
        set({ error: message });
        throw new Error(message);
      }
    },

    updateIncidentType: async (id, payload) => {
      try {
        const updated = await incidentTypeRepository.update(id, payload);
        set((state) => ({
          incidentTypes: state.incidentTypes.map((t) => (t.id === id ? updated : t)),
        }));
        return updated;
      } catch (error) {
        const message = getErrorMessage(error);
        set({ error: message });
        throw new Error(message);
      }
    },

    deleteIncidentType: async (id) => {
      try {
        await incidentTypeRepository.remove(id);
        set((state) => ({ incidentTypes: state.incidentTypes.filter((t) => t.id !== id) }));
      } catch (error) {
        const message = getErrorMessage(error);
        set({ error: message });
        throw new Error(message);
      }
    },

    clearError: () => set({ error: null }),
  };
});
