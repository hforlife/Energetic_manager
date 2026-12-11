'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { Region, CreateRegionPayload } from '../../types';

interface RegionFormProps {
  editing: Region | null;
  onSubmit: (payload: CreateRegionPayload) => Promise<void>;
  onCancel: () => void;
}

export function RegionForm({ editing, onSubmit, onCancel }: RegionFormProps) {
  const [form, setForm] = React.useState<CreateRegionPayload>({
    code: editing?.code ?? '',
    name: editing?.name ?? '',
  });
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await onSubmit(form);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="card-base space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-foreground">Code</label>
          <Input
            placeholder="Ex: KY"
            value={form.code}
            onChange={(e) => setForm((f) => ({ ...f, code: e.target.value }))}
            required
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-foreground">Nom</label>
          <Input
            placeholder="Ex: Kayes"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            required
          />
        </div>
      </div>
      <div className="flex justify-end gap-3">
        <Button type="button" variant="outline" onClick={onCancel}>
          Annuler
        </Button>
        <Button type="submit" variant="primary" isLoading={isSubmitting}>
          {editing ? 'Mettre à jour' : 'Créer'}
        </Button>
      </div>
    </form>
  );
}