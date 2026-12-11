'use client';

import { Button } from '@/components/ui/button';
import { FiAlertTriangle } from 'react-icons/fi';
import type { ComplaintCategory } from '../../types/index';

interface ComplaintCategoryDeleteDialogProps {
  category: ComplaintCategory;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ComplaintCategoryDeleteDialog({ category, onConfirm, onCancel }: ComplaintCategoryDeleteDialogProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="glass-modal w-full max-w-sm space-y-4 p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-status-urgent-bg text-status-urgent-fg">
            <FiAlertTriangle className="h-5 w-5" />
          </div>
          <h3 className="font-semibold text-foreground">Supprimer cette catégorie ?</h3>
        </div>
        <p className="text-sm text-muted-foreground">
          La catégorie &quot;{category.name}&quot; sera définitivement supprimée. Les réclamations liées ne pourront
          pas utiliser cette catégorie.
        </p>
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