import { documentRepository } from '../repositories';
import type { DocumentType } from '../types';

interface ArchiveGeneratedDocumentInput {
  blob: Blob;
  fileName: string;
  entityType: string;
  entityId: string;
  documentType?: DocumentType;
}

/**
 * Archive automatiquement dans Documents un PDF genere dans le navigateur.
 *
 * L'echec est volontairement non bloquant : le fichier a deja ete
 * telecharge par l'agent, et une indisponibilite de l'archivage ne doit
 * pas transformer une generation reussie en erreur.
 */
export async function archiveGeneratedDocument(
  input: ArchiveGeneratedDocumentInput
): Promise<boolean> {
  try {
    await documentRepository.archiveGenerated(input);
    return true;
  } catch (error) {
    console.warn(
      "[documents] Archivage automatique impossible pour l'entite",
      input.entityType,
      input.entityId,
      error
    );
    return false;
  }
}
