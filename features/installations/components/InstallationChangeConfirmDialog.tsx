'use client';

import { Button } from '@/components/ui/button';
import { FiAlertTriangle } from 'react-icons/fi';
import type { InstallationStatus, InstallationWithRelations } from '../types/index';

interface InstallationChangeConfirmDialogProps {
  installation: InstallationWithRelations;
  currentStatusLabel: string;
  nextStatus?: InstallationStatus;
  nextStatusLabel?: string;
  currentSubscriberLabel: string;
  nextSubscriberLabel?: string;
  isSubmitting?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function InstallationChangeConfirmDialog({
  installation,
  currentStatusLabel,
  nextStatus,
  nextStatusLabel,
  currentSubscriberLabel,
  nextSubscriberLabel,
  isSubmitting = false,
  onConfirm,
  onCancel,
}: InstallationChangeConfirmDialogProps) {
  const hasSubscriberChange = Boolean(nextSubscriberLabel);
  const hasStatusChange = Boolean(nextStatus);
  const isResiliation = nextStatus === 'RESILIE';

  let title = 'Confirmer le changement de statut ?';
  if (hasSubscriberChange && hasStatusChange) {
    title = 'Confirmer les modifications importantes ?';
  } else if (hasSubscriberChange) {
    title = "Confirmer le changement d'abonné ?";
  }

  const warning = isResiliation
    ? 'Une installation résiliée ne devrait plus être utilisée pour le service. Vérifiez que cette action est intentionnelle.'
    : hasSubscriberChange
      ? "La réaffectation d'une installation à un autre abonné peut impacter le suivi et le service associés. Vérifiez que ce changement est intentionnel."
      : 'Ce changement peut affecter le suivi et le service associés à cette installation.';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="installation-change-dialog-title"
        className="glass-modal w-full max-w-md space-y-4 p-5"
      >
        <div className="flex items-center gap-3">
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
              isResiliation
                ? 'bg-status-urgent-bg text-status-urgent-fg'
                : 'bg-status-warning-bg text-status-warning-fg'
            }`}
          >
            <FiAlertTriangle className="h-5 w-5" />
          </div>
          <h3 id="installation-change-dialog-title" className="font-semibold text-foreground">
            {title}
          </h3>
        </div>

        <div className="space-y-2 text-sm text-muted-foreground">
          {hasSubscriberChange && (
            <p>
              L&apos;installation{' '}
              <span className="font-medium text-foreground">
                « {installation.installation_number} »
              </span>{' '}
              sera réaffectée de{' '}
              <span className="font-medium text-foreground">« {currentSubscriberLabel} »</span>{' '}
              à <span className="font-medium text-foreground">« {nextSubscriberLabel} »</span>.
            </p>
          )}

          {hasStatusChange && (
            <p>
              Le statut de l&apos;installation{' '}
              <span className="font-medium text-foreground">
                « {installation.installation_number} »
              </span>{' '}
              passera de{' '}
              <span className="font-medium text-foreground">« {currentStatusLabel} »</span> à{' '}
              <span className="font-medium text-foreground">« {nextStatusLabel} »</span>.
            </p>
          )}
        </div>

        <p
          className={`rounded-xl border px-3 py-2 text-xs ${
            isResiliation
              ? 'border-status-urgent-fg/20 bg-status-urgent-bg text-status-urgent-fg'
              : 'border-status-warning-fg/20 bg-status-warning-bg text-status-warning-fg'
          }`}
        >
          {warning}
        </p>

        <div className="flex justify-end gap-3 pt-2">
          <Button variant="outline" onClick={onCancel} disabled={isSubmitting}>
            Annuler
          </Button>
          <Button
            variant={isResiliation ? 'destructive' : 'warning'}
            onClick={onConfirm}
            isLoading={isSubmitting}
          >
            Confirmer
          </Button>
        </div>
      </div>
    </div>
  );
}
