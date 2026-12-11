'use client';

import * as React from 'react';
import { FiAlertCircle } from 'react-icons/fi';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AddressCascadePicker, type AddressPickerHandle } from '@/features/localisation/components/AddressCascadePicker';
import { SubscriberSelect } from '@/features/subscribers/components/SubscriberSelect';
import type {
  IncidentWithLabels,
  CreateIncidentPayload,
  IncidentPriority,
} from '../../types/index';
import type { IncidentType } from '../../types/incident-type.types';
import type { IncidentStatus } from '../../types/incident-status.types';

interface IncidentFormProps {
  editing: IncidentWithLabels | null;
  incidentTypes: IncidentType[];
  incidentStatuses: IncidentStatus[];
  onSubmit: (payload: CreateIncidentPayload) => Promise<void>;
  onCancel: () => void;
}

const reporterTypeOptions = ['ABONNE', 'TIERS', 'AGENT', 'ANONYME'];

const reporterTypeLabel: Record<string, string> = {
  ABONNE: 'Abonné',
  TIERS: 'Tiers',
  AGENT: 'Agent',
  ANONYME: 'Anonyme',
};

const priorityOptions: { value: IncidentPriority; label: string }[] = [
  { value: 'BASSE', label: 'Basse' },
  { value: 'NORMALE', label: 'Normale' },
  { value: 'HAUTE', label: 'Haute' },
  { value: 'URGENTE', label: 'Urgente' },
];

function getErrorMessage(error: unknown): string {
  if (error && typeof error === 'object' && 'message' in error) {
    const message = (error as { message?: unknown }).message;
    if (typeof message === 'string' && message.length > 0) return message;
  }
  if (error instanceof Error && error.message) return error.message;
  return 'Une erreur est survenue';
}

export function IncidentForm({
  editing,
  incidentTypes,
  incidentStatuses,
  onSubmit,
  onCancel,
}: IncidentFormProps) {
  const [form, setForm] = React.useState(() => ({
    type_id: editing?.type_id ?? '',
    priority: (editing?.priority ?? 'NORMALE') as IncidentPriority,
    subscriber_id: editing?.subscriber_id ?? '',
    reporter_type: editing?.reporter_type ?? '',
    reporter_first_name: editing?.reporter_first_name ?? '',
    reporter_last_name: editing?.reporter_last_name ?? '',
    reporter_phone: editing?.reporter_phone ?? '',
    description: editing?.description ?? '',
  }));
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [submitError, setSubmitError] = React.useState<string | null>(null);
  const addressRef = React.useRef<AddressPickerHandle>(null);

  const currentStatusName = incidentStatuses.find((s) => s.id === editing?.status_id)?.name;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const addressId = await addressRef.current?.resolve();
      const payload: CreateIncidentPayload = {
        type_id: form.type_id,
        subscriber_id: form.subscriber_id || null,
        priority: form.priority,
        reporter_type: form.reporter_type || null,
        reporter_first_name: form.reporter_first_name || null,
        reporter_last_name: form.reporter_last_name || null,
        reporter_phone: form.reporter_phone || null,
        description: form.description || null,
        address_id: addressId || null,
      };
      await onSubmit(payload);
    } catch (error) {
      setSubmitError(getErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="glass-modal w-full max-w-2xl max-h-[90vh] overflow-y-auto space-y-5 p-5">
        <h3 className="text-lg font-semibold text-foreground">
          {editing ? `Modifier l'incident ${editing.incident_number}` : 'Signaler un incident'}
        </h3>

        <form onSubmit={handleSubmit} className="space-y-5">
          {submitError && (
            <div className="flex items-start gap-2 rounded-lg bg-status-urgent-bg px-3 py-2 text-sm text-status-urgent-fg">
              <FiAlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{submitError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Type d&apos;incident</label>
              <select
                value={form.type_id}
                onChange={(e) => setForm((f) => ({ ...f, type_id: e.target.value }))}
                className="input-base"
                required
              >
                <option value="">Sélectionner...</option>
                {incidentTypes.map((type) => (
                  <option key={type.id} value={type.id}>
                    {type.name} ({type.code})
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Statut</label>
              <div className="input-base flex items-center bg-muted/40 text-muted-foreground">
                {editing ? currentStatusName ?? '—' : 'Nouveau'}
              </div>
              <p className="text-xs text-muted-foreground">
                Le statut est géré depuis la liste des incidents.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Priorité</label>
              <select
                value={form.priority}
                onChange={(e) => setForm((f) => ({ ...f, priority: e.target.value as IncidentPriority }))}
                className="input-base"
              >
                {priorityOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Abonné concerné</label>
              <SubscriberSelect
                value={form.subscriber_id}
                onValueChange={(v) => setForm((f) => ({ ...f, subscriber_id: v }))}
                selectedLabel={editing?.subscriber_number || undefined}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Signalé par</label>
              <select
                value={form.reporter_type}
                onChange={(e) => setForm((f) => ({ ...f, reporter_type: e.target.value }))}
                className="input-base"
              >
                <option value="">Sélectionner...</option>
                {reporterTypeOptions.map((option) => (
                  <option key={option} value={option}>
                    {reporterTypeLabel[option]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Prénom du signalant</label>
              <Input
                placeholder="Ex : Mamadou"
                value={form.reporter_first_name}
                onChange={(e) => setForm((f) => ({ ...f, reporter_first_name: e.target.value }))}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Nom du signalant</label>
              <Input
                placeholder="Ex : Coulibaly"
                value={form.reporter_last_name}
                onChange={(e) => setForm((f) => ({ ...f, reporter_last_name: e.target.value }))}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Téléphone du signalant</label>
              <Input
                placeholder="Ex : +223 76 00 00 00"
                value={form.reporter_phone}
                onChange={(e) => setForm((f) => ({ ...f, reporter_phone: e.target.value }))}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">Description</label>
            <textarea
              className="input-base min-h-[84px] w-full"
              placeholder="Décrivez l'incident (localisation, nature du problème...)"
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              required
            />
          </div>

          <AddressCascadePicker
            ref={addressRef}
            defaultExistingId={editing?.address_id ?? null}
          />

          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={onCancel}>
              Annuler
            </Button>
            <Button type="submit" variant="primary" isLoading={isSubmitting}>
              {editing ? 'Mettre à jour' : 'Signaler'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
