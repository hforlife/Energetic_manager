'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { ComplaintCategory, CreateComplaintCategoryPayload, UpdateComplaintCategoryPayload } from '../../types/index';

interface ComplaintCategoryFormProps {
  editing: ComplaintCategory | null;
  onSubmit: (payload: CreateComplaintCategoryPayload | UpdateComplaintCategoryPayload) => Promise<void>;
  onCancel: () => void;
}

export function ComplaintCategoryForm({ editing, onSubmit, onCancel }: ComplaintCategoryFormProps) {
  const [form, setForm] = React.useState({
    code: editing?.code ?? '',
    name: editing?.name ?? '',
  });
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [submitError, setSubmitError] = React.useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      await onSubmit(form);
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'Une erreur est survenue');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="glass-modal w-full max-w-md space-y-5 p-5">
        <h3 className="text-lg font-semibold text-foreground">
          {editing ? 'Modifier la catégorie de réclamation' : 'Nouvelle catégorie de réclamation'}
        </h3>

        {submitError && (
          <div className="rounded-xl border border-danger/20 bg-danger/10 p-3 text-sm text-danger">
            {submitError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">Code</label>
            <Input
              placeholder="Ex : FACTURATION"
              value={form.code}
              onChange={(e) => setForm((f) => ({ ...f, code: e.target.value.toUpperCase() }))}
              required
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">Libellé</label>
            <Input
              placeholder="Ex : Facturation / relance"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              required
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={onCancel}>
              Annuler
            </Button>
            <Button type="submit" variant="primary" isLoading={isSubmitting}>
              {editing ? 'Mettre à jour' : 'Créer'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}