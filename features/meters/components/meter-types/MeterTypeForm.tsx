'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type {
  MeterType,
  CreateMeterTypePayload,
  UpdateMeterTypePayload,
} from '../../types/index';

interface MeterTypeFormProps {
  editing: MeterType | null;
  onSubmit: (payload: CreateMeterTypePayload | UpdateMeterTypePayload) => Promise<void>;
  onCancel: () => void;
}

export function MeterTypeForm({ editing, onSubmit, onCancel }: MeterTypeFormProps) {
  const [form, setForm] = React.useState({
    code: editing?.code ?? '',
    name: editing?.name ?? '',
    technology: editing?.technology ?? '',
  });
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const payload = {
        ...form,
        technology: form.technology || null,
      };
      await onSubmit(payload as CreateMeterTypePayload | UpdateMeterTypePayload);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="glass-modal w-full max-w-md max-h-[90vh] overflow-y-auto space-y-5 p-5">
        <h3 className="text-lg font-semibold text-foreground">
          {editing ? 'Modifier le type de compteur' : 'Nouveau type de compteur'}
        </h3>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Code</label>
              <Input
                placeholder="Ex: ME-3T"
                value={form.code}
                onChange={(e) => setForm((f) => ({ ...f, code: e.target.value }))}
                required
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Technologie</label>
              <select
                value={form.technology}
                onChange={(e) => setForm((f) => ({ ...f, technology: e.target.value }))}
                className="input-base"
              >
                <option value="">Non précisée</option>
                <option value="ELECTROMECANIQUE">Électromécanique</option>
                <option value="ELECTRONIQUE">Électronique</option>
                <option value="PREPAID">Prépayé</option>
                <option value="SMART">Smart</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">Nom</label>
            <Input
              placeholder="Ex: Compteur triphasé"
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