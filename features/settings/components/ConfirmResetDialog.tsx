'use client';

import { Button } from '@/components/ui/button';
import { FiAlertTriangle } from 'react-icons/fi';

interface ConfirmResetDialogProps {
  title: string;
  message: string;
  confirmLabel?: string;
  isLoading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

/**
 * Confirmation avant réinitialisation.
 *
 * Utilisée par les préférences personnelles et les paramètres système :
 * la réinitialisation écrase les valeurs personnalisées par l'utilisateur.
 */
export function ConfirmResetDialog({
  title,
  message,
  confirmLabel = 'Réinitialiser',
  isLoading = false,
  onConfirm,
  onCancel,
}: ConfirmResetDialogProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="glass-modal w-full max-w-sm space-y-4 p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-status-warning-bg text-status-warning-fg">
            <FiAlertTriangle className="h-5 w-5" />
          </div>
          <h3 className="font-semibold text-foreground">{title}</h3>
        </div>
        <p className="text-sm text-muted-foreground">{message}</p>
        <div className="flex justify-end gap-3 pt-2">
          <Button variant="outline" onClick={onCancel} disabled={isLoading}>
            Annuler
          </Button>
          <Button
            variant="warning"
            onClick={onConfirm}
            isLoading={isLoading}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
