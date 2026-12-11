import { z } from 'zod';
import {
  documentSchema,
  documentTypeEnum,
} from '../schemas/document.schema';

export type Document = z.infer<typeof documentSchema>;
export type DocumentType = z.infer<typeof documentTypeEnum>;

export interface DocumentWithLabels extends Document {
  entity_label?: string;
  uploaded_by_name?: string;
  download_url?: string;
  file_size_human?: string | null;
}

export interface CreateDocumentPayload {
  entity_type: string;
  entity_id: string;
  document_type: DocumentType | null;
  uploaded_by: string | null;
  file: File;
}