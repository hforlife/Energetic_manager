import { create } from 'zustand';
import { documentRepository } from '../repositories';
import type {
  DocumentWithLabels,
  CreateDocumentPayload,
} from '../types/document.types';
import type { EntityReference } from '../types/entity.types';
import type { StaffMember } from '../types/staff.types';

interface DocumentsState {
  documents: DocumentWithLabels[];
  entities: EntityReference[];
  staff: StaffMember[];

  isLoading: boolean;
  isLoadingReferences: boolean;
  error: string | null;

  fetchDocuments: () => Promise<void>;
  fetchReferences: () => Promise<void>;

  createDocument: (payload: CreateDocumentPayload) => Promise<DocumentWithLabels>;
  deleteDocument: (id: string) => Promise<void>;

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

export const useDocumentsStore = create<DocumentsState>((set) => {
  let documentsInFlight: Promise<void> | null = null;
  let referencesInFlight: Promise<void> | null = null;

  return {
    documents: [],
    entities: [],
    staff: [],

    isLoading: false,
    isLoadingReferences: false,
    error: null,

    fetchDocuments: () => {
      if (documentsInFlight) return documentsInFlight;
      set({ isLoading: true, error: null });
      const request = documentRepository
        .listAll()
        .then((documents) => {
          set({ documents, isLoading: false });
        })
        .catch((error) => {
          set({ error: getErrorMessage(error), isLoading: false });
        })
        .finally(() => {
          documentsInFlight = null;
        });
      documentsInFlight = request;
      return request;
    },

    fetchReferences: () => {
      if (referencesInFlight) return referencesInFlight;
      set({ isLoadingReferences: true, error: null });
      const request = documentRepository
        .listReferences()
        .then(({ entities, staff }) => {
          set({ entities, staff, isLoadingReferences: false });
        })
        .catch((error) => {
          set({ error: getErrorMessage(error), isLoadingReferences: false });
        })
        .finally(() => {
          referencesInFlight = null;
        });
      referencesInFlight = request;
      return request;
    },

    createDocument: async (payload) => {
      try {
        const document = await documentRepository.create(payload);
        set((state) => ({ documents: [document, ...state.documents] }));
        return document;
      } catch (error) {
        const message = getErrorMessage(error);
        set({ error: message });
        throw new Error(message);
      }
    },

    deleteDocument: async (id) => {
      try {
        await documentRepository.remove(id);
        set((state) => ({
          documents: state.documents.filter((d) => d.id !== id),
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