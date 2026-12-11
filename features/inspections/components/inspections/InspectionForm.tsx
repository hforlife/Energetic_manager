'use client';

import * as React from 'react';
import { FiPlus, FiTrash2 } from 'react-icons/fi';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useInspectionsStore } from '../../store/inspections.store';
import { useAuthStore, hasModulePermission } from '@/features/auth/store/auth.store';
import { MissionSelect } from '@/components/ui/mission-select';
import type {
  InspectionWithLabels,
  CreateInspectionPayload,
  InspectionItemDraft,
} from '../../types/index';
import type { CreateInspectionItemPayload } from '../../types/inspection-item.types';
import type { InspectionResult } from '../../types/inspection-result.types';
import type { InspectionReferences } from '../../repositories/inspection.repository';
import {
  generalConditionOptions,
  generalConditionLabel,
  locationStatusOptions,
  locationStatusLabel,
  itemResultOptions,
  itemResultLabel,
} from '../inspectionConfig';

interface InspectionFormProps {
  editing: InspectionWithLabels | null;
  inspectionResults: InspectionResult[];
  references: InspectionReferences | null;
  onSubmit: (
    payload: CreateInspectionPayload,
    items: CreateInspectionItemPayload[],
    incidentIds: string[]
  ) => Promise<void>;
  onCancel: () => void;
}

function initialItems(editing: InspectionWithLabels | null): InspectionItemDraft[] {
  if (editing && editing.items.length > 0) {
    return editing.items.map((item) => ({
      code: item.code ?? '',
      label: item.label,
      result: item.result ?? '',
      observation: item.observation ?? '',
    }));
  }
  return [{ code: '', label: '', result: '', observation: '' }];
}

export function InspectionForm({
  editing,
  inspectionResults,
  references,
  onSubmit,
  onCancel,
}: InspectionFormProps) {
  const currentUser = useAuthStore((s) => s.currentUser);
  const canEdit = hasModulePermission(currentUser, 'inspection', 'edit');

  const [form, setForm] = React.useState({
    inspection_number: editing?.inspection_number ?? '',
    mission_id: editing?.mission_id ?? '',
    installation_id: editing?.installation_id ?? '',
    meter_id: editing?.meter_id ?? '',
    performed_by: editing?.performed_by ?? '',
    result_id: editing?.result_id ?? '',
    general_condition: editing?.general_condition ?? '',
    location_status: editing?.location_status ?? '',
    compliant: editing?.compliant ?? null,
    description: editing?.description ?? '',
    observations: editing?.observations ?? '',
    inspection_date: editing?.inspection_date ?? '',
    inspection_time: editing?.inspection_time ?? '',
    digital_signature: editing?.digital_signature ?? '',
  });
  const [items, setItems] = React.useState<InspectionItemDraft[]>(() => initialItems(editing));
  const [incidentIds, setIncidentIds] = React.useState<Set<string>>(
    () => new Set(editing?.incident_ids ?? [])
  );
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [submitError, setSubmitError] = React.useState<string | null>(null);
  const isLoadingCode = useInspectionsStore((s) => s.isLoadingCode);
  const fetchNextInspectionNumber = useInspectionsStore((s) => s.fetchNextInspectionNumber);

  React.useEffect(() => {
    if (editing) return;
    let active = true;
    fetchNextInspectionNumber()
      .then((code) => {
        if (active) setForm((f) => ({ ...f, inspection_number: code }));
      })
      .catch(() => undefined);
    return () => { active = false; };
  }, [editing, fetchNextInspectionNumber]);

  if (!references) return null;

  const updateItem = (index: number, patch: Partial<InspectionItemDraft>) => {
    setItems((prev) => prev.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  };

  const addItem = () => {
    setItems((prev) => [...prev, { code: '', label: '', result: '', observation: '' }]);
  };

  const removeItem = (index: number) => {
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  const toggleIncident = (id: string) => {
    setIncidentIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const payload: CreateInspectionPayload = {
        inspection_number: form.inspection_number || undefined,
        mission_id: form.mission_id,
        installation_id: form.installation_id || null,
        meter_id: form.meter_id || null,
        performed_by: form.performed_by || null,
        result_id: form.result_id || null,
        general_condition: form.general_condition || null,
        compliant: form.compliant,
        location_status: form.location_status || null,
        description: form.description || null,
        observations: form.observations || null,
        inspection_date: form.inspection_date || null,
        inspection_time: form.inspection_time || null,
        digital_signature: form.digital_signature || null,
      };
      const itemPayloads = items
        .filter((item) => item.label.trim() !== '')
        .map((item) => ({
          code: item.code || null,
          label: item.label,
          result: item.result || null,
          observation: item.observation || null,
        }));
      await onSubmit(payload, itemPayloads, Array.from(incidentIds));
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'Une erreur est survenue');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="glass-modal w-full max-w-3xl max-h-[92vh] overflow-y-auto space-y-5 p-5">
        <h3 className="text-lg font-semibold text-foreground">
          {editing ? `Modifier l'inspection ${editing.inspection_number}` : 'Nouvelle inspection'}
        </h3>

        {submitError && (
          <div className="rounded-xl border border-danger/20 bg-danger/10 p-3 text-sm text-danger">
            {submitError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Numéro d&apos;inspection</label>
              <div className="flex h-11 items-center rounded-xl bg-muted px-4 text-sm">
                <span className="font-mono text-foreground">
                  {editing
                    ? editing.inspection_number
                    : isLoadingCode
                      ? 'Génération...'
                      : form.inspection_number}
                </span>
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Mission liée</label>
              <MissionSelect
                value={form.mission_id}
                onValueChange={(v) => setForm((f) => ({ ...f, mission_id: v }))}
                options={references.missions}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Installation</label>
              <select
                value={form.installation_id}
                onChange={(e) => setForm((f) => ({ ...f, installation_id: e.target.value }))}
                className="input-base"
              >
                <option value="">Aucune</option>
                {references.installations.map((installation) => (
                  <option key={installation.id} value={installation.id}>
                    {installation.installation_number}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Compteur</label>
              <select
                value={form.meter_id}
                onChange={(e) => setForm((f) => ({ ...f, meter_id: e.target.value }))}
                className="input-base"
              >
                <option value="">Aucun</option>
                {references.meters.map((meter) => (
                  <option key={meter.id} value={meter.id}>
                    {meter.meter_number}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Inspecteur (opérateur)</label>
              <select
                value={form.performed_by}
                onChange={(e) => setForm((f) => ({ ...f, performed_by: e.target.value }))}
                className="input-base"
              >
                <option value="">Sélectionner...</option>
                {references.performers.map((performer) => (
                  <option key={performer.id} value={performer.id}>
                    {performer.first_name} {performer.last_name} — {performer.role}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Résultat</label>
              <select
                value={form.result_id}
                onChange={(e) => setForm((f) => ({ ...f, result_id: e.target.value }))}
                className="input-base"
              >
                <option value="">Sélectionner...</option>
                {inspectionResults.map((result) => (
                  <option key={result.id} value={result.id}>
                    {result.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Conforme aux normes</label>
              <select
                value={form.compliant === null ? '' : form.compliant ? 'true' : 'false'}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    compliant: e.target.value === '' ? null : e.target.value === 'true',
                  }))
                }
                className="input-base"
              >
                <option value="">Indéterminé</option>
                <option value="true">Oui</option>
                <option value="false">Non</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Date d&apos;inspection</label>
              <Input
                type="date"
                value={form.inspection_date}
                onChange={(e) => setForm((f) => ({ ...f, inspection_date: e.target.value }))}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Heure</label>
              <Input
                type="time"
                value={form.inspection_time}
                onChange={(e) => setForm((f) => ({ ...f, inspection_time: e.target.value }))}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">État général du site</label>
              <select
                value={form.general_condition}
                onChange={(e) => setForm((f) => ({ ...f, general_condition: e.target.value }))}
                className="input-base"
              >
                <option value="">Sélectionner...</option>
                {generalConditionOptions.map((option) => (
                  <option key={option} value={option}>
                    {generalConditionLabel[option]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Accessibilité du site</label>
              <select
                value={form.location_status}
                onChange={(e) => setForm((f) => ({ ...f, location_status: e.target.value }))}
                className="input-base"
              >
                <option value="">Sélectionner...</option>
                {locationStatusOptions.map((option) => (
                  <option key={option} value={option}>
                    {locationStatusLabel[option]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">Description</label>
            <textarea
              className="input-base min-h-[64px] w-full"
              placeholder="Objet et contexte de l'inspection"
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">Observations</label>
            <textarea
              className="input-base min-h-[64px] w-full"
              placeholder="Observations et remarques de l'inspecteur"
              value={form.observations}
              onChange={(e) => setForm((f) => ({ ...f, observations: e.target.value }))}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">Signature numérique</label>
            <textarea
              className="input-base min-h-[52px] w-full"
              placeholder="Signature de l'inspecteur (texte)"
              value={form.digital_signature}
              onChange={(e) => setForm((f) => ({ ...f, digital_signature: e.target.value }))}
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-foreground">Éléments contrôlés</label>
              {canEdit && (
                <button
                  type="button"
                  onClick={addItem}
                  className="flex items-center gap-1.5 text-xs font-medium text-secondary hover:text-secondary/80 transition-colors"
                >
                  <FiPlus className="h-3.5 w-3.5" />
                  Ajouter un élément
                </button>
              )}
            </div>
            <div className="space-y-2">
              {items.map((item, index) => (
                <div key={index} className="flex items-start gap-2 rounded-xl border border-border-custom p-2.5">
                  <div className="w-28">
                    <Input
                      placeholder="Code"
                      value={item.code ?? ''}
                      onChange={(e) => updateItem(index, { code: e.target.value })}
                    />
                  </div>
                  <div className="flex-1">
                    <Input
                      placeholder="Libellé de l'élément"
                      value={item.label}
                      onChange={(e) => updateItem(index, { label: e.target.value })}
                    />
                  </div>
                  <select
                    value={item.result ?? ''}
                    onChange={(e) => updateItem(index, { result: e.target.value })}
                    className="input-base w-32 text-xs"
                  >
                    <option value="">Résultat</option>
                    {itemResultOptions.map((option) => (
                      <option key={option} value={option}>
                        {itemResultLabel[option]}
                      </option>
                    ))}
                  </select>
                  {canEdit && (
                    <button
                      type="button"
                      onClick={() => removeItem(index)}
                      className="p-1.5 rounded-lg text-muted-foreground hover:bg-status-urgent-bg hover:text-status-urgent-fg transition-colors"
                      title="Supprimer l'élément"
                    >
                      <FiTrash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">Incidents liés ({incidentIds.size})</label>
            <div className="max-h-44 space-y-1.5 overflow-y-auto rounded-xl border border-border-custom p-3">
              {references.incidents.map((incident) => {
                const isSelected = incidentIds.has(incident.id);
                return (
                  <label
                    key={incident.id}
                    className="flex cursor-pointer items-center gap-2 text-sm text-foreground"
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleIncident(incident.id)}
                      className="h-4 w-4 rounded accent-secondary"
                    />
                    <span className="font-mono text-xs font-medium">{incident.incident_number}</span>
                    <span className="truncate text-xs text-muted-foreground">
                      {incident.description ?? ''}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={onCancel}>
              Annuler
            </Button>
            <Button type="submit" variant="primary" isLoading={isSubmitting}>
              {editing ? 'Mettre à jour' : 'Enregistrer l\'inspection'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}