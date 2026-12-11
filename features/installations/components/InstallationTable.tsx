'use client';

import * as React from 'react';
import { FiPlus, FiSearch, FiZap, FiEdit2, FiTrash2, FiFileText, FiAlertCircle, FiX } from 'react-icons/fi';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { useInstallationsStore } from '../store/installations.store';
import { useAuthStore, hasModulePermission } from '@/features/auth/store/auth.store';
import { installationAddressRepository } from '../repositories';
import { InstallationForm, type InstallationFormSubmitMeta } from './InstallationForm';
import { InstallationDeleteDialog } from './InstallationDeleteDialog';
import { InstallationChangeConfirmDialog } from './InstallationChangeConfirmDialog';
import { InstallationFeedbackToast, type InstallationFeedback } from './InstallationFeedbackToast';
import type {
  InstallationWithRelations,
  CreateInstallationPayload,
  UpdateInstallationPayload,
  InstallationAddressLite,
  InstallationStatus,
} from '../types/index';

const installationStatusConfig = {
  ACTIVE: { label: 'Active', className: 'bg-status-success-bg text-status-success-fg' },
  INACTIVE: { label: 'Inactive', className: 'bg-muted text-muted-foreground' },
  EN_ATTENTE: { label: 'En attente', className: 'bg-status-active-bg text-status-active-fg' },
  RESILIE: { label: 'Résilié', className: 'bg-status-urgent-bg text-status-urgent-fg' },
} as const;

const installationTypeConfig: Record<string, string> = {
  RESIDENTIEL: 'Résidentiel',
  COMMERCIAL: 'Commercial',
  INDUSTRIEL: 'Industriel',
  ADMINISTRATIF: 'Administratif',
};

const connectionTypeConfig: Record<string, string> = {
  MONOPHASE: 'Monophasé',
  TRIPHASE: 'Triphasé',
  BRANCHEMENT_DIRECT: 'Branchement direct',
};

interface PendingInstallationChange {
  installation: InstallationWithRelations;
  payload: UpdateInstallationPayload;
  nextStatus?: InstallationStatus;
  nextSubscriberLabel?: string;
}

function formatSubscriberLabel(installation: InstallationWithRelations): string {
  const parts = [installation.subscriber_number, installation.subscriber_name].filter(Boolean);
  return parts.length > 0 ? parts.join(' — ') : 'Abonné actuel';
}

function getErrorMessage(error: unknown): string {
  if (error && typeof error === 'object' && 'message' in error) {
    const message = (error as { message?: unknown }).message;
    if (typeof message === 'string' && message.length > 0) return message;
  }
  if (error instanceof Error && error.message) return error.message;
  return 'Une erreur est survenue.';
}

export function InstallationTable() {
  const currentUser = useAuthStore((s) => s.currentUser);
  const installations = useInstallationsStore((s) => s.installations);
  const isLoading = useInstallationsStore((s) => s.isLoading);
  const error = useInstallationsStore((s) => s.error);
  const clearError = useInstallationsStore((s) => s.clearError);
  const fetchInstallations = useInstallationsStore((s) => s.fetchInstallations);
  const createInstallation = useInstallationsStore((s) => s.createInstallation);
  const updateInstallation = useInstallationsStore((s) => s.updateInstallation);
  const deleteInstallation = useInstallationsStore((s) => s.deleteInstallation);
  const generateInstallationReport = useInstallationsStore((s) => s.generateInstallationReport);

  const canCreate = hasModulePermission(currentUser, 'installations', 'create');
  const canEdit = hasModulePermission(currentUser, 'installations', 'edit');
  const canDelete = hasModulePermission(currentUser, 'installations', 'delete');

  const [search, setSearch] = React.useState('');
  const [showForm, setShowForm] = React.useState(false);
  const [editing, setEditing] = React.useState<InstallationWithRelations | null>(null);
  const [installationToDelete, setInstallationToDelete] = React.useState<InstallationWithRelations | null>(null);
  const [addresses, setAddresses] = React.useState<InstallationAddressLite[]>([]);
  const [generatingId, setGeneratingId] = React.useState<string | null>(null);
  const [feedback, setFeedback] = React.useState<InstallationFeedback | null>(null);
  const [pendingChange, setPendingChange] = React.useState<PendingInstallationChange | null>(null);
  const [isApplyingChange, setIsApplyingChange] = React.useState(false);
  const [isDeleting, setIsDeleting] = React.useState(false);

  React.useEffect(() => {
    if (installations.length === 0) fetchInstallations();
  }, [installations.length, fetchInstallations]);

  React.useEffect(() => {
    if (addresses.length === 0) {
      installationAddressRepository
        .listAll()
        .then(setAddresses)
        .catch(() => {
          // Repli : la liste des adresses reste vide si l'API échoue.
        });
    }
  }, [addresses.length]);

  React.useEffect(() => {
    if (!feedback) return;
    const timeout = window.setTimeout(
      () => setFeedback(null),
      feedback.type === 'success' ? 6000 : 9000
    );
    return () => window.clearTimeout(timeout);
  }, [feedback]);

  const filtered = installations.filter((i) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      i.installation_number.toLowerCase().includes(q) ||
      (i.subscriber_name?.toLowerCase().includes(q) ?? false) ||
      (i.subscriber_number?.toLowerCase().includes(q) ?? false)
    );
  });

  const openCreate = () => {
    setEditing(null);
    setShowForm(true);
  };

  const openEdit = (installation: InstallationWithRelations) => {
    setEditing(installation);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditing(null);
  };

  const showFeedback = (type: InstallationFeedback['type'], message: string) => {
    setFeedback({ type, message });
  };

  const persistInstallation = async (
    payload: CreateInstallationPayload | UpdateInstallationPayload,
    installation: InstallationWithRelations | null
  ) => {
    try {
      if (installation) {
        const updated = await updateInstallation(
          installation.id,
          payload as UpdateInstallationPayload
        );
        closeForm();
        showFeedback(
          'success',
          `Installation ${updated.installation_number} mise à jour avec succès.`
        );
      } else {
        const created = await createInstallation(payload as CreateInstallationPayload);
        closeForm();
        showFeedback(
          'success',
          `Installation ${created.installation_number} créée avec succès.`
        );
      }
    } catch (submitError) {
      showFeedback(
        'error',
        `Impossible d'enregistrer l'installation : ${getErrorMessage(submitError)}`
      );
    }
  };

  const handleSubmit = async (
    payload: CreateInstallationPayload | UpdateInstallationPayload,
    meta?: InstallationFormSubmitMeta
  ) => {
    if (!editing) {
      await persistInstallation(payload, null);
      return;
    }

    const nextStatus =
      payload.status && payload.status !== editing.status ? payload.status : undefined;
    const subscriberChanged = Boolean(
      payload.subscriber_id && payload.subscriber_id !== editing.subscriber_id
    );

    if (nextStatus || subscriberChanged) {
      setPendingChange({
        installation: editing,
        payload: payload as UpdateInstallationPayload,
        nextStatus,
        nextSubscriberLabel: subscriberChanged
          ? meta?.subscriberLabel || 'Nouvel abonné sélectionné'
          : undefined,
      });
      return;
    }

    await persistInstallation(payload, editing);
  };

  const handleConfirmChange = async () => {
    if (!pendingChange) return;

    const { installation, payload, nextStatus, nextSubscriberLabel } = pendingChange;
    const nextStatusLabel = nextStatus
      ? installationStatusConfig[nextStatus]?.label ?? nextStatus
      : undefined;

    setIsApplyingChange(true);
    try {
      await updateInstallation(installation.id, payload);
      closeForm();

      let successMessage = `Installation ${installation.installation_number} mise à jour avec succès.`;
      if (nextSubscriberLabel && nextStatusLabel) {
        successMessage = `Abonné et statut de l'installation ${installation.installation_number} modifiés avec succès.`;
      } else if (nextSubscriberLabel) {
        successMessage = `Abonné de l'installation ${installation.installation_number} modifié avec succès.`;
      } else if (nextStatusLabel) {
        successMessage = `Statut de l'installation ${installation.installation_number} modifié en « ${nextStatusLabel} ».`;
      }

      showFeedback('success', successMessage);
    } catch (changeError) {
      showFeedback(
        'error',
        `Impossible d'appliquer les modifications de l'installation : ${getErrorMessage(changeError)}`
      );
    } finally {
      setIsApplyingChange(false);
      setPendingChange(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!installationToDelete) return;

    const target = installationToDelete;
    setIsDeleting(true);
    try {
      await deleteInstallation(target.id);
      showFeedback(
        'success',
        `Installation ${target.installation_number} supprimée avec succès.`
      );
    } catch (deleteError) {
      showFeedback(
        'error',
        `Impossible de supprimer l'installation : ${getErrorMessage(deleteError)}`
      );
    } finally {
      setIsDeleting(false);
      setInstallationToDelete(null);
    }
  };

  const handleGenerateReport = (installation: InstallationWithRelations) => {
    setGeneratingId(installation.id);
    generateInstallationReport(installation.id)
      .catch(() => undefined)
      .finally(() => setGeneratingId(null));
  };

  return (
    <div className="space-y-4">
      {feedback && (
        <InstallationFeedbackToast
          feedback={feedback}
          onClose={() => setFeedback(null)}
        />
      )}

      {error && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-danger/30 bg-status-urgent-bg px-4 py-3 text-sm text-status-urgent-fg">
          <span className="flex items-center gap-2">
            <FiAlertCircle className="h-4 w-4 shrink-0" />
            {error.message}
          </span>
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

      <div className="flex items-center justify-between gap-4">
        <div className="w-full max-w-sm">
          <Input
            leftIcon={FiSearch} className="h-9"
            placeholder="Rechercher une installation..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        {canCreate && (
          <Button variant="primary" size="sm" onClick={openCreate} className="shrink-0">
            <FiPlus className="h-4 w-4" />
            Nouvelle installation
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
          <FiZap className="h-10 w-10 text-muted-foreground/40 mb-3" />
          <p className="text-sm text-muted-foreground">Aucune installation trouvée</p>
        </div>
      )}

      {!isLoading && filtered.length > 0 && (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Numéro</TableHead>
              <TableHead>Abonné</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Connexion</TableHead>
              <TableHead>Puissance</TableHead>
              <TableHead>Branchement</TableHead>
              <TableHead>Statut</TableHead>
              <TableHead className="w-20">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((installation) => {
              const status = installationStatusConfig[installation.status] ?? installationStatusConfig['ACTIVE'];
              return (
                <TableRow key={installation.id}>
                  <TableCell className="font-mono text-xs font-medium">
                    {installation.installation_number}
                  </TableCell>
                  <TableCell className="text-xs">
                    {installation.subscriber_name ?? '—'}
                    <span className="ml-1 text-muted-foreground">
                      {installation.subscriber_number}
                    </span>
                  </TableCell>
                  <TableCell className="text-xs">
                    {installationTypeConfig[installation.installation_type]}
                  </TableCell>
                  <TableCell className="text-xs">
                    {connectionTypeConfig[installation.connection_type]}
                  </TableCell>
                  <TableCell className="text-xs">
                    {installation.contracted_power != null
                      ? `${installation.contracted_power} kVA`
                      : '—'}
                  </TableCell>
                  <TableCell className="text-xs">
                    {installation.connection_date ?? '—'}
                  </TableCell>
                  <TableCell>
                    <span className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${status.className}`}>
                      {status.label}
                    </span>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <button
                        onClick={() => handleGenerateReport(installation)}
                        disabled={generatingId === installation.id}
                        className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50"
                        title="Générer le rapport PDF"
                      >
                        <FiFileText className="h-3.5 w-3.5" />
                      </button>
                      {canEdit && (
                        <button
                          onClick={() => openEdit(installation)}
                          className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50"
                        >
                          <FiEdit2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                      {canDelete && (
                        <button
                          onClick={() => setInstallationToDelete(installation)}
                          className="p-1.5 rounded-lg hover:bg-status-urgent-bg text-muted-foreground hover:text-status-urgent-fg transition-colors disabled:opacity-50"
                        >
                          <FiTrash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      )}

      {showForm && (
        <InstallationForm
          editing={editing}
          addresses={addresses}
          onSubmit={handleSubmit}
          onCancel={closeForm}
        />
      )}

      {pendingChange && (
        <InstallationChangeConfirmDialog
          installation={pendingChange.installation}
          currentStatusLabel={
            installationStatusConfig[pendingChange.installation.status]?.label ??
            pendingChange.installation.status
          }
          nextStatus={pendingChange.nextStatus}
          nextStatusLabel={
            pendingChange.nextStatus
              ? installationStatusConfig[pendingChange.nextStatus]?.label ??
                pendingChange.nextStatus
              : undefined
          }
          currentSubscriberLabel={formatSubscriberLabel(pendingChange.installation)}
          nextSubscriberLabel={pendingChange.nextSubscriberLabel}
          isSubmitting={isApplyingChange}
          onConfirm={handleConfirmChange}
          onCancel={() => setPendingChange(null)}
        />
      )}

      {installationToDelete && (
        <InstallationDeleteDialog
          installation={installationToDelete}
          isSubmitting={isDeleting}
          onConfirm={handleConfirmDelete}
          onCancel={() => setInstallationToDelete(null)}
        />
      )}
    </div>
  );
}