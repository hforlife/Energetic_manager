import { apiClient } from '@/lib/api/client';
import type { ApiPaginatedResponse, ListQueryParams } from '@/lib/api/api.types';
import type {
  CreateDocumentPayload,
  DocumentType,
  DocumentWithLabels,
  EntityReference,
  StaffMember,
} from '../types/index';

const BASE_URL = '/v1/documents';

export const documentRepository = {
  async list(params?: ListQueryParams): Promise<ApiPaginatedResponse<DocumentWithLabels>> {
    const { data } = await apiClient.get<ApiPaginatedResponse<DocumentWithLabels>>(BASE_URL, { params });
    return data;
  },

  async listAll(): Promise<DocumentWithLabels[]> {
    const { data } = await apiClient.get<ApiPaginatedResponse<DocumentWithLabels>>(BASE_URL, { params: { per_page: 100 } });
    return data.data;
  },

  async getById(id: string): Promise<DocumentWithLabels> {
    const { data } = await apiClient.get<{ data: DocumentWithLabels }>(`${BASE_URL}/${id}`);
    return data.data;
  },

  async create(payload: CreateDocumentPayload): Promise<DocumentWithLabels> {
    const formData = new FormData();
    formData.append('entity_type', payload.entity_type);
    formData.append('entity_id', payload.entity_id);
    if (payload.document_type) formData.append('document_type', payload.document_type);
    if (payload.uploaded_by) formData.append('uploaded_by', payload.uploaded_by);
    formData.append('file', payload.file);
    const { data } = await apiClient.post<{ data: DocumentWithLabels }>(BASE_URL, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.data;
  },

  /**
   * Archive un PDF genere cote navigateur dans le registre Documents.
   *
   * Le fichier est transmis en multipart comme un import manuel, mais
   * l'auteur n'est pas choisi : le backend utilise l'utilisateur connecte.
   */
  async archiveGenerated(payload: {
    blob: Blob;
    fileName: string;
    entityType: string;
    entityId: string;
    documentType?: DocumentType;
  }): Promise<DocumentWithLabels> {
    const file = new File([payload.blob], payload.fileName, {
      type: payload.blob.type || 'application/pdf',
    });

    return this.create({
      entity_type: payload.entityType,
      entity_id: payload.entityId,
      document_type: payload.documentType ?? 'RAPPORT',
      uploaded_by: null,
      file,
    });
  },

  async remove(id: string): Promise<void> {
    await apiClient.delete(`${BASE_URL}/${id}`);
  },

  async getByEntity(entityType: string, entityId: string): Promise<DocumentWithLabels[]> {
    const { data } = await apiClient.get<{ data: DocumentWithLabels[] }>(`${BASE_URL}/entity/${entityType}/${entityId}`);
    return data.data;
  },

  async listReferences(): Promise<{ entities: EntityReference[]; staff: StaffMember[] }> {
    const { data } = await apiClient.get<{ entities: EntityReference[]; staff: StaffMember[] }>(
      `${BASE_URL}/references`
    );
    return data;
  },
};