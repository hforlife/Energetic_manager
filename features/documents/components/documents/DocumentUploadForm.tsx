'use client';

import * as React from 'react';
import { FiUpload, FiFileText, FiX, FiAlertCircle } from 'react-icons/fi';
import { Button } from '@/components/ui/button';
import { formatFileSize, entityTypeLabel, entityTypeOrder } from '../documentConfig';
import type { CreateDocumentPayload, DocumentType, EntityReference, StaffMember } from '../../types/index';

interface DocumentUploadFormProps {
  entities: EntityReference[];
  staff: StaffMember[];
  onSubmit: (payload: CreateDocumentPayload) => Promise<void>;
  onCancel: () => void;
}

const typeOptions: { value: DocumentType; label: string }[] = [
  { value: 'FACTURE', label: 'Facture' },
  { value: 'CONTRAT', label: 'Contrat' },
  { value: 'RAPPORT', label: 'Rapport' },
  { value: 'CERTIFICAT', label: 'Certificat' },
  { value: 'AUTRE', label: 'Autre' },
];

export function DocumentUploadForm({ entities, staff, onSubmit, onCancel }: DocumentUploadFormProps) {
  const [documentType, setDocumentType] = React.useState<DocumentType | ''>('');
  const [entityType, setEntityType] = React.useState('');
  const [entityId, setEntityId] = React.useState('');
  const [uploadedBy, setUploadedBy] = React.useState('');
  const [file, setFile] = React.useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [submitError, setSubmitError] = React.useState('');

  const groupedEntities = React.useMemo(() => {
    return entities.reduce<Record<string, EntityReference[]>>((acc, entity) => {
      (acc[entity.entity_type] ??= []).push(entity);
      return acc;
    }, {});
  }, [entities]);

  const handleEntityChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const entity = entities.find((item) => item.id === e.target.value);
    setEntityId(e.target.value);
    setEntityType(entity?.entity_type ?? '');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFile(e.target.files?.[0] ?? null);
  };

  const clearFile = () => {
    setFile(null);
    const input = document.getElementById('document-file-input') as HTMLInputElement | null;
    if (input) input.value = '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!entityId) {
      setSubmitError('Veuillez sélectionner une entité concernée.');
      return;
    }
    if (!file) {
      setSubmitError('Veuillez sélectionner un fichier.');
      return;
    }

    setSubmitError('');
    setIsSubmitting(true);
    try {
      await onSubmit({
        entity_type: entityType,
        entity_id: entityId,
        document_type: documentType || null,
        uploaded_by: uploadedBy || null,
        file,
      });
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'Une erreur est survenue');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="glass-modal w-full max-w-2xl max-h-[90vh] overflow-y-auto space-y-5 p-5">
        <h3 className="text-lg font-semibold text-foreground">Importer un document</h3>

        <form onSubmit={handleSubmit} className="space-y-5">
          {submitError && (
            <div className="flex items-start gap-2 rounded-xl border border-danger/30 bg-status-urgent-bg px-4 py-3 text-sm text-status-urgent-fg">
              <FiAlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{submitError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Type de document</label>
              <select
                value={documentType}
                onChange={(e) => setDocumentType(e.target.value as DocumentType)}
                className="input-base"
                required
              >
                <option value="">Sélectionner...</option>
                {typeOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Entité concernée</label>
              <select
                value={entityId}
                onChange={handleEntityChange}
                className="input-base"
                required
              >
                <option value="">Sélectionner...</option>
                {entityTypeOrder.map((type) => {
                  const group = groupedEntities[type];
                  if (!group || group.length === 0) return null;
                  return (
                    <optgroup key={type} label={entityTypeLabel(type)}>
                      {group.map((entity) => (
                        <option key={`${entity.entity_type}-${entity.id}`} value={entity.id}>
                          {entity.label}
                        </option>
                      ))}
                    </optgroup>
                  );
                })}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">Fichier</label>
            <input
              id="document-file-input"
              type="file"
              className="sr-only"
              required
              onChange={handleFileChange}
            />

            {file ? (
              <div className="flex items-center justify-between gap-3 rounded-xl border border-dashed border-border-custom bg-muted/40 p-4">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-secondary/10 text-secondary">
                    <FiFileText className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">{file.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatFileSize(file.size)}
                      {file.type ? ` · ${file.type}` : ''}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <label
                    htmlFor="document-file-input"
                    className="cursor-pointer rounded-lg px-2.5 py-1.5 text-xs text-secondary transition-colors hover:bg-muted"
                  >
                    Remplacer
                  </label>
                  <button
                    type="button"
                    onClick={clearFile}
                    className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-status-urgent-bg hover:text-status-urgent-fg"
                    title="Retirer le fichier"
                  >
                    <FiX className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ) : (
              <label
                htmlFor="document-file-input"
                className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border-custom bg-muted/40 px-4 py-8 text-center transition-colors hover:border-secondary hover:bg-muted/70"
              >
                <FiUpload className="h-6 w-6 text-muted-foreground" />
                <span className="text-sm font-medium text-foreground">Cliquez pour choisir un fichier</span>
                <span className="text-xs text-muted-foreground">
                  Le nom, la taille et le type MIME seront détectés automatiquement
                </span>
              </label>
            )}
          </div>

          <div className="space-y-1.5 sm:max-w-xs">
            <label className="text-sm font-medium text-foreground">Déposé par</label>
            <select
              value={uploadedBy}
              onChange={(e) => setUploadedBy(e.target.value)}
              className="input-base"
            >
              <option value="">Moi (utilisateur connecté)</option>
              {staff.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.first_name} {member.last_name} — {member.role}
                </option>
              ))}
            </select>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={onCancel}>
              Annuler
            </Button>
            <Button type="submit" variant="primary" isLoading={isSubmitting}>
              Importer
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}