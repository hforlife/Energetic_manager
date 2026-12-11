'use client';

import { Button } from '@/components/ui/button';
import { FiAlertTriangle } from 'react-icons/fi';
import type { Region } from '../../types';

interface RegionDeleteDialogProps {
  region: Region;
  error?: string | null;
  onConfirm: () => void;
  onCancel: () => void;
}

export function RegionDeleteDialog({ region, error, onConfirm, onCancel }: RegionDeleteDialogProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="glass-modal w-full max-w-sm space-y-4 p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-status-urgent-bg text-status-urgent-fg">
            <FiAlertTriangle className="h-5 w-5" />
          </div>
          <h3 className="font-semibold text-foreground">Supprimer cette région ?</h3>
        </div>
        <p className="text-sm text-muted-foreground">
          &quot;{region.name}&quot; et toutes ses villes/communes/quartiers rattachés seront supprimés (cascade).
        </p>
        {error && (
          <div className="rounded-lg bg-status-urgent-bg p-3 text-sm text-status-urgent-fg">
            {error}
          </div>
        )}
        <div className="flex justify-end gap-3 pt-2">
          <Button variant="outline" onClick={onCancel}>
            Annuler
          </Button>
          <Button variant="destructive" onClick={onConfirm}>
            Supprimer
          </Button>
        </div>
      </div>
    </div>
  );
}
