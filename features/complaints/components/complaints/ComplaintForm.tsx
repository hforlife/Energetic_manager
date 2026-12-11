'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AddressCascadePicker, type AddressPickerHandle } from '@/features/localisation/components/AddressCascadePicker';
import { SubscriberSelect } from '@/features/subscribers/components/SubscriberSelect';
import { useComplaintsStore } from '../../store/complaints.store';
import type {
  ComplaintWithLabels,
  CreateComplaintPayload,
  ComplaintPriority,
  ComplaintChannel,
} from '../../types/index';
import type { ComplaintCategory } from '../../types/complaint-category.types';
import type { ComplaintStatus } from '../../types/complaint-status.types';
import type { StaffMember } from '../../types/staff.types';

interface ComplaintFormProps {
  editing: ComplaintWithLabels | null;
  categories: ComplaintCategory[];
  statuses: ComplaintStatus[];
  staff: StaffMember[];
  onSubmit: (payload: CreateComplaintPayload) => Promise<void>;
  onCancel: () => void;
}

const channelOptions: { value: ComplaintChannel; label: string }[] = [
  { value: 'MOBILE', label: 'App mobile' },
  { value: 'AGENCE', label: 'Agence' },
  { value: 'GUICHET', label: 'Guichet' },
  { value: 'APPEL', label: 'Appel' },
];

const priorityOptions: { value: ComplaintPriority; label: string }[] = [
  { value: 'CRITIQUE', label: 'Critique' },
  { value: 'HAUTE', label: 'Haute' },
  { value: 'MOYENNE', label: 'Moyenne' },
  { value: 'BASSE', label: 'Basse' },
];

export function ComplaintForm({
  editing,
  categories,
  statuses,
  staff,
  onSubmit,
  onCancel,
}: ComplaintFormProps) {
  const [form, setForm] = React.useState(() => {
    const defaultStatus =
      (editing?.status_id ?? '') ||
      statuses.find((s) => s.code === 'NOUVELLE')?.id ||
      statuses[0]?.id ||
      '';
    return {
      complaint_number: editing?.complaint_number ?? '',
      category_id: editing?.category_id ?? '',
      status_id: defaultStatus,
      channel: (editing?.channel ?? '') as ComplaintChannel | '',
      priority: (editing?.priority ?? '') as ComplaintPriority | '',
      subcategory: editing?.subcategory ?? '',
      description: editing?.description ?? '',
      submitted_at: editing?.submitted_at ?? '',
      subscriber_id: editing?.subscriber_id ?? '',
      handled_by: editing?.handled_by ?? '',
    };
  });
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [submitError, setSubmitError] = React.useState<string | null>(null);
  const addressRef = React.useRef<AddressPickerHandle>(null);
  const isLoadingCode = useComplaintsStore((s) => s.isLoadingCode);
  const fetchNextComplaintNumber = useComplaintsStore((s) => s.fetchNextComplaintNumber);

  React.useEffect(() => {
    if (editing) return;
    let active = true;
    fetchNextComplaintNumber()
      .then((code) => {
        if (active) setForm((f) => ({ ...f, complaint_number: code }));
      })
      .catch(() => undefined);
    return () => { active = false; };
  }, [editing, fetchNextComplaintNumber]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const addressId = await addressRef.current?.resolve();
      const payload: CreateComplaintPayload = {
        complaint_number: form.complaint_number || undefined,
        category_id: form.category_id,
        status_id: form.status_id,
        channel: form.channel || null,
        priority: form.priority || null,
        subcategory: form.subcategory || null,
        description: form.description || null,
        submitted_at: form.submitted_at || null,
        subscriber_id: form.subscriber_id || null,
        handled_by: form.handled_by || null,
        address_id: addressId || null,
      };
      await onSubmit(payload);
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'Une erreur est survenue');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="glass-modal w-full max-w-2xl max-h-[90vh] overflow-y-auto space-y-5 p-5">
        <h3 className="text-lg font-semibold text-foreground">
          {editing ? `Modifier la réclamation ${editing.complaint_number}` : 'Nouvelle réclamation'}
        </h3>

        {submitError && (
          <div className="rounded-xl border border-danger/20 bg-danger/10 p-3 text-sm text-danger">
            {submitError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Numéro de réclamation</label>
              <div className="flex h-11 items-center rounded-xl bg-muted px-4 text-sm">
                <span className="font-mono text-foreground">
                  {editing
                    ? editing.complaint_number
                    : isLoadingCode
                      ? 'Génération...'
                      : form.complaint_number}
                </span>
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Catégorie</label>
              <select
                value={form.category_id}
                onChange={(e) => setForm((f) => ({ ...f, category_id: e.target.value }))}
                className="input-base"
                required
              >
                <option value="">Sélectionner...</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name} ({category.code})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Statut</label>
              <select
                value={form.status_id}
                onChange={(e) => setForm((f) => ({ ...f, status_id: e.target.value }))}
                className="input-base"
                required
              >
                <option value="">Sélectionner...</option>
                {statuses.map((status) => (
                  <option key={status.id} value={status.id}>
                    {status.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Priorité</label>
              <select
                value={form.priority}
                onChange={(e) => setForm((f) => ({ ...f, priority: e.target.value as ComplaintPriority }))}
                className="input-base"
              >
                <option value="">Sélectionner...</option>
                {priorityOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Canal</label>
              <select
                value={form.channel}
                onChange={(e) => setForm((f) => ({ ...f, channel: e.target.value as ComplaintChannel }))}
                className="input-base"
              >
                <option value="">Sélectionner...</option>
                {channelOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Abonné concerné</label>
              <SubscriberSelect
                value={form.subscriber_id}
                onValueChange={(v) => setForm((f) => ({ ...f, subscriber_id: v }))}
                selectedLabel={editing?.subscriber_number || undefined}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Date de soumission</label>
              <Input
                type="date"
                value={form.submitted_at}
                onChange={(e) => setForm((f) => ({ ...f, submitted_at: e.target.value }))}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Sous-catégorie</label>
              <Input
                placeholder="Ex : Facture erronée"
                value={form.subcategory}
                onChange={(e) => setForm((f) => ({ ...f, subcategory: e.target.value }))}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Agent de traitement</label>
              <select
                value={form.handled_by}
                onChange={(e) => setForm((f) => ({ ...f, handled_by: e.target.value }))}
                className="input-base"
              >
                <option value="">Aucun</option>
                {staff.map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.first_name} {member.last_name} — {member.role}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">Description</label>
            <textarea
              className="input-base min-h-[84px] w-full"
              placeholder="Détails de la réclamation"
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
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
              {editing ? 'Mettre à jour' : 'Enregistrer la réclamation'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}