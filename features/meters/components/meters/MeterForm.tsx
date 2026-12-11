'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, type SelectOption } from '@/components/ui/select';
import type {
  MeterWithType,
  CreateMeterPayload,
  UpdateMeterPayload,
} from '../../types/index';
import type { MeterType } from '../../types/index';
import { useMetersStore } from '../../store/meters.store';

interface MeterFormProps {
  editing: MeterWithType | null;
  meterTypes: MeterType[];
  onSubmit: (payload: CreateMeterPayload | UpdateMeterPayload) => Promise<void>;
  onCancel: () => void;
}

const CALIBER_OPTIONS: SelectOption[] = [
  { value: '5', label: '5 A' },
  { value: '10', label: '10 A' },
  { value: '15', label: '15 A' },
  { value: '20', label: '20 A' },
  { value: '25', label: '25 A' },
  { value: '30', label: '30 A' },
  { value: '35', label: '35 A' },
  { value: '40', label: '40 A' },
  { value: '45', label: '45 A' },
  { value: '50', label: '50 A' },
];

export function MeterForm({ editing, meterTypes, onSubmit, onCancel }: MeterFormProps) {
  const fetchNextMeterNumber = useMetersStore((s) => s.fetchNextMeterNumber);
  const isLoadingCode = useMetersStore((s) => s.isLoadingCode);
  const [form, setForm] = React.useState({
    meter_number: '',
    meter_type_id: editing?.meter_type_id ?? '',
    reference: editing?.reference ?? '',
    brand: editing?.brand ?? '',
    model: editing?.model ?? '',
    power: editing?.power?.toString() ?? '',
    caliber: editing?.caliber ?? '',
    subscribed_current: editing?.subscribed_current?.toString() ?? '',
    installed_at: editing?.installed_at ?? '',
    removed_at: editing?.removed_at ?? '',
    status: editing?.status ?? 'EN_SERVICE' as const,
    initial_index: editing?.initial_index?.toString() ?? '0',
  });
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  // En édition, conserve visible un calibre historique hors de la liste (ex. "10/30").
  const existingCaliber = editing?.caliber;
  const caliberOptions = React.useMemo(() => {
    if (!existingCaliber || CALIBER_OPTIONS.some((o) => o.value === existingCaliber)) {
      return CALIBER_OPTIONS;
    }
    return [...CALIBER_OPTIONS, { value: existingCaliber, label: `${existingCaliber} A` }];
  }, [existingCaliber]);

  React.useEffect(() => {
    if (editing) return;
    let active = true;
    fetchNextMeterNumber()
      .then((code) => {
        if (active) setForm((f) => ({ ...f, meter_number: code }));
      })
      .catch(() => {
        // Repli : le champ reste saisissable si l'API échoue.
      });
    return () => { active = false; };
  }, [editing, fetchNextMeterNumber]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const payload = {
        ...form,
        meter_type_id: form.meter_type_id,
        power: form.power === '' ? null : Number(form.power),
        caliber: form.caliber || null,
        subscribed_current: form.subscribed_current === '' ? null : Number(form.subscribed_current),
        initial_index: Number(form.initial_index),
        reference: form.reference || null,
        brand: form.brand || null,
        model: form.model || null,
        installed_at: form.installed_at || null,
        removed_at: form.removed_at || null,
      };
      await onSubmit(payload as CreateMeterPayload | UpdateMeterPayload);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="glass-modal w-full max-w-lg max-h-[90vh] overflow-y-auto space-y-5 p-5">
        <h3 className="text-lg font-semibold text-foreground">
          {editing ? 'Modifier le compteur' : 'Nouveau compteur'}
        </h3>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Type de compteur</label>
              <select
                value={form.meter_type_id}
                onChange={(e) => setForm((f) => ({ ...f, meter_type_id: e.target.value }))}
                className="input-base"
                required
              >
                <option value="">Sélectionner...</option>
                {meterTypes.map((type) => (
                  <option key={type.id} value={type.id}>
                    {type.name} ({type.code})
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Numéro compteur</label>
              <Input
                value={editing?.meter_number ?? (isLoadingCode ? 'Génération...' : form.meter_number)}
                readOnly
                disabled
                placeholder="Auto-généré par le système"
                className="font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Référence</label>
              <Input
                placeholder="Ex: REF-A010"
                value={form.reference}
                onChange={(e) => setForm((f) => ({ ...f, reference: e.target.value }))}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Marque</label>
              <Input
                placeholder="Ex: Iskraemeco"
                value={form.brand}
                onChange={(e) => setForm((f) => ({ ...f, brand: e.target.value }))}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Modèle</label>
              <Input
                placeholder="Ex: MT381"
                value={form.model}
                onChange={(e) => setForm((f) => ({ ...f, model: e.target.value }))}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Puissance (kVA)</label>
              <Input
                type="number"
                step="any"
                min="0.1"
                placeholder="Ex: 9.2"
                value={form.power}
                onChange={(e) => setForm((f) => ({ ...f, power: e.target.value }))}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Calibre (A)</label>
              <Select
                value={form.caliber}
                onValueChange={(caliber) => setForm((f) => ({ ...f, caliber }))}
                options={caliberOptions}
                placeholder="Sélectionner..."
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Intensité souscrite (A)</label>
              <Input
                type="number"
                step="1"
                min="1"
                placeholder="Ex: 25"
                value={form.subscribed_current}
                onChange={(e) => setForm((f) => ({ ...f, subscribed_current: e.target.value }))}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Date d&apos;installation</label>
              <Input
                type="date"
                value={form.installed_at}
                onChange={(e) => setForm((f) => ({ ...f, installed_at: e.target.value }))}
                required
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Date de retrait</label>
              <Input
                type="date"
                value={form.removed_at}
                onChange={(e) => setForm((f) => ({ ...f, removed_at: e.target.value }))}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Statut</label>
              <select
                value={form.status}
                onChange={(e) => setForm((f) => ({ ...f, status: e.target.value as typeof form.status }))}
                className="input-base"
              >
                <option value="EN_SERVICE">En service</option>
                <option value="HORS_SERVICE">Hors service</option>
                <option value="EN_REPARATION">En réparation</option>
                <option value="RETIRE">Retiré</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Index initial</label>
              <Input
                type="number"
                step="any"
                min="0"
                value={form.initial_index}
                onChange={(e) => setForm((f) => ({ ...f, initial_index: e.target.value }))}
              />
            </div>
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