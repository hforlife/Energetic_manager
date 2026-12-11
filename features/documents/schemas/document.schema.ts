import { z } from 'zod';

export const documentTypeEnum = z.enum(['FACTURE', 'CONTRAT', 'RAPPORT', 'CERTIFICAT', 'AUTRE']);

/**
 * Schéma de base — reflète la table `documents`
 */
export const documentSchema = z.object({
  id: z.string().uuid(),
  entity_type: z.string().min(1),
  entity_id: z.string().uuid(),
  file_name: z.string().min(1),
  file_path: z.string().min(1),
  mime_type: z.string().nullable().optional(),
  file_size: z.number().int().positive().nullable().optional(),
  document_type: documentTypeEnum.nullable().optional(),
  uploaded_at: z.string().datetime().nullable().optional(),
  uploaded_by: z.string().uuid().nullable().optional(),
  created_at: z.string().datetime().nullable().optional(),
  updated_at: z.string().datetime().nullable().optional(),
});

export type DocumentSchema = typeof documentSchema;