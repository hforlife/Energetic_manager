'use client';

import * as React from 'react';
import { FiPlus, FiSearch, FiFileText, FiTrash2, FiUpload, FiDownload, FiX } from 'react-icons/fi';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { useDocumentsStore } from '../../store/documents.store';
import { useAuthStore, hasModulePermission } from '@/features/auth/store/auth.store';
import { DocumentUploadForm } from './DocumentUploadForm';
import { DocumentDeleteDialog } from './DocumentDeleteDialog';
import { documentTypeLabel, documentTypeClassName, formatFileSize } from '../documentConfig';
import type { DocumentWithLabels, CreateDocumentPayload } from '../../types/index';
import { formatDate } from '@/lib/utils/format';
import { apiClient } from '@/lib/api/client';

export function DocumentTable() {
  const currentUser = useAuthStore((s) => s.currentUser);
  const documents = useDocumentsStore((s) => s.documents);
  const entities = useDocumentsStore((s) => s.entities);
  const staff = useDocumentsStore((s) => s.staff);
  const isLoading = useDocumentsStore((s) => s.isLoading);
  const error = useDocumentsStore((s) => s.error);

  const fetchDocuments = useDocumentsStore((s) => s.fetchDocuments);
  const fetchReferences = useDocumentsStore((s) => s.fetchReferences);
  const createDocument = useDocumentsStore((s) => s.createDocument);
  const deleteDocument = useDocumentsStore((s) => s.deleteDocument);
  const clearError = useDocumentsStore((s) => s.clearError);

  const canCreate = hasModulePermission(currentUser, 'documents', 'create');
  const canDelete = hasModulePermission(currentUser, 'documents', 'delete');

  const [search, setSearch] = React.useState('');
  const [typeFilter, setTypeFilter] = React.useState('ALL');
  const [showForm, setShowForm] = React.useState(false);
  const [documentToDelete, setDocumentToDelete] = React.useState<DocumentWithLabels | null>(null);

  const typeOptions = ['FACTURE', 'CONTRAT', 'RAPPORT', 'CERTIFICAT', 'AUTRE'];

  React.useEffect(() => {
    fetchDocuments();
  }, [fetchDocuments]);

  React.useEffect(() => {
    if (entities.length === 0 || staff.length === 0) fetchReferences();
  }, [entities.length, staff.length, fetchReferences]);

  const filtered = documents.filter((d) => {
    if (typeFilter !== 'ALL' && d.document_type !== typeFilter) return false;
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      d.file_name.toLowerCase().includes(q) ||
      (d.document_type?.toLowerCase().includes(q) ?? false) ||
      (d.entity_label?.toLowerCase().includes(q) ?? false) ||
      (d.uploaded_by_name?.toLowerCase().includes(q) ?? false)
    );
  });

  const openCreate = () => {
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
  };

  const handleSubmit = async (payload: CreateDocumentPayload) => {
    await createDocument(payload);
    closeForm();
  };

  const handleConfirmDelete = async () => {
    if (!documentToDelete) return;
    try {
      await deleteDocument(documentToDelete.id);
    } catch {
      // l'erreur est déjà exposée via le store
    } finally {
      setDocumentToDelete(null);
    }
  };

  const handleDownload = async (document: DocumentWithLabels) => {
    if (!document.download_url) return;
    try {
      const response = await apiClient.get(document.download_url, {
        responseType: 'blob',
      });
      const blob = new Blob([response.data], {
        type: document.mime_type || 'application/octet-stream',
      });
      const url = URL.createObjectURL(blob);
      const anchor = window.document.createElement('a');
      anchor.href = url;
      anchor.download = document.file_name;
      window.document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
    } catch {
      // fallback : ouvrir l'URL directe
      window.open(document.download_url, '_blank');
    }
  };

  return (
    <div className="space-y-4">
      {error && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-danger/30 bg-status-urgent-bg px-4 py-3 text-sm text-status-urgent-fg">
          <span>{error}</span>
          <button
            type="button"
            onClick={clearError}
            className="shrink-0 rounded-lg p-1 transition-colors hover:bg-white/10"
            title="Fermer"
          >
            <FiX className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex w-full max-w-lg items-center gap-3">
          <div className="w-full">
            <Input
              leftIcon={FiSearch} className="h-9"
              placeholder="Rechercher un document..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="input-base h-9 w-auto text-xs shrink-0"
          >
            <option value="ALL">Tous les types</option>
            {typeOptions.map((type) => (
              <option key={type} value={type}>
                {documentTypeLabel(type)}
              </option>
            ))}
          </select>
        </div>
        {canCreate && (
          <Button variant="primary" size="sm" onClick={openCreate} className="shrink-0">
            <FiPlus className="h-4 w-4" />
            Importer un document
          </Button>
        )}
      </div>

      {isLoading && (
        <div className="space-y-2">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="glass-card h-14 animate-pulse bg-muted/50" />
          ))}
        </div>
      )}

      {!isLoading && filtered.length === 0 && (
        <div className="glass-card flex flex-col items-center justify-center py-10 text-center">
          <FiUpload className="h-10 w-10 text-muted-foreground/40 mb-3" />
          <p className="text-sm text-muted-foreground">Aucun document trouvé</p>
        </div>
      )}

      {!isLoading && filtered.length > 0 && (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Fichier</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Entité</TableHead>
              <TableHead>Taille</TableHead>
              <TableHead>MIME</TableHead>
              <TableHead>Déposé le</TableHead>
              <TableHead>Déposé par</TableHead>
              <TableHead className="w-24">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((document) => (
              <TableRow key={document.id}>
                <TableCell>
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-secondary/10 text-secondary">
                      <FiFileText className="h-4 w-4" />
                    </div>
                    <span className="max-w-[220px] truncate text-xs font-medium">{document.file_name}</span>
                  </div>
                </TableCell>
                <TableCell>
                  <span className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${documentTypeClassName(document.document_type)}`}>
                    {documentTypeLabel(document.document_type)}
                  </span>
                </TableCell>
                <TableCell className="text-xs">{document.entity_label ?? '—'}</TableCell>
                <TableCell className="text-xs">{formatFileSize(document.file_size)}</TableCell>
                <TableCell className="font-mono text-xs">{document.mime_type ?? '—'}</TableCell>
                <TableCell className="text-xs">
                  {document.uploaded_at ? formatDate(document.uploaded_at) : '—'}
                </TableCell>
                <TableCell className="text-xs">{document.uploaded_by_name ?? '—'}</TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => handleDownload(document)}
                      className="p-1.5 rounded-lg hover:bg-secondary/10 text-muted-foreground hover:text-secondary transition-colors"
                      title="Télécharger"
                    >
                      <FiDownload className="h-3.5 w-3.5" />
                    </button>
                    {canDelete && (
                      <button
                        onClick={() => setDocumentToDelete(document)}
                        className="p-1.5 rounded-lg hover:bg-status-urgent-bg text-muted-foreground hover:text-status-urgent-fg transition-colors"
                        title="Supprimer"
                      >
                        <FiTrash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      {showForm && (
        <DocumentUploadForm
          entities={entities}
          staff={staff}
          onSubmit={handleSubmit}
          onCancel={closeForm}
        />
      )}

      {documentToDelete && (
        <DocumentDeleteDialog
          document={documentToDelete}
          onConfirm={handleConfirmDelete}
          onCancel={() => setDocumentToDelete(null)}
        />
      )}
    </div>
  );
}