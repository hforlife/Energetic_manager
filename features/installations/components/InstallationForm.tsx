'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AddressCascadePicker, type AddressPickerHandle } from '@/features/localisation/components/AddressCascadePicker';
import { SubscriberSelect } from '@/features/subscribers/components/SubscriberSelect';
import { useInstallationsStore } from '../store/installations.store';
import type {
  InstallationWithRelations,
  CreateInstallationPayload,
  UpdateInstallationPayload,
  InstallationAddressLite,
} from '../types/index';

export interface InstallationFormSubmitMeta {
  subscriberLabel?: string;
}

interface InstallationFormProps {
  editing: InstallationWithRelations | null;
  addresses: InstallationAddressLite[];
  onSubmit: (
    payload: CreateInstallationPayload | UpdateInstallationPayload,
    meta?: InstallationFormSubmitMeta
  ) => Promise<void>;
  onCancel: () => void;
}

export function InstallationForm({ editing, addresses, onSubmit, onCancel }: InstallationFormProps) {
  const fetchNextInstallationNumber = useInstallationsStore((s) => s.fetchNextInstallationNumber);
  const isLoadingCode = useInstallationsStore((s) => s.isLoadingCode);
  const [form, setForm] = React.useState({
    subscriber_id: editing?.subscriber_id ?? '',
    installation_number: editing?.installation_number ?? '',
    installation_type: editing?.installation_type ?? ('RESIDENTIEL' as const),
    connection_type: editing?.connection_type ?? ('MONOPHASE' as const),
    contracted_power: editing?.contracted_power?.toString() ?? '',
    connection_date: editing?.connection_date ?? '',
    status: editing?.status ?? ('ACTIVE' as const),
    description: editing?.description ?? '',
  });
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [subscriberLabel, setSubscriberLabel] = React.useState(
    editing?.subscriber_number
      ? `${editing.subscriber_number} — ${editing.subscriber_name ?? ''}`.trim()
      : ''
  );
  const addressRef = React.useRef<AddressPickerHandle>(null);

  React.useEffect(() => {
    if (editing) return;
    let active = true;
    fetchNextInstallationNumber()
      .then((code) => {
        if (active) setForm((f) => ({ ...f, installation_number: code }));
      })
      .catch(() => {
        // Repli : le champ reste saisissable si l'API échoue.
      });
    return () => { active = false; };
  }, [editing, fetchNextInstallationNumber]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const addressId = await addressRef.current?.resolve();
      const payload = {
        subscriber_id: form.subscriber_id,
        installation_number: form.installation_number || undefined,
        address_id: addressId || null,
        installation_type: form.installation_type,
        connection_type: form.connection_type,
        contracted_power: form.contracted_power === '' ? null : Number(form.contracted_power),
        connection_date: form.connection_date || null,
        status: form.status,
        description: form.description || null,
      };
      await onSubmit(payload as CreateInstallationPayload | UpdateInstallationPayload, {
        subscriberLabel: subscriberLabel || undefined,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const existingAddresses = addresses.map((a) => ({ id: a.id, label: a.line }));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="glass-modal w-full max-w-lg max-h-[90vh] overflow-y-auto space-y-5 p-5">
        <h3 className="text-lg font-semibold text-foreground">
          {editing ? 'Modifier l&apos;installation' : 'Nouvelle installation'}
        </h3>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Abonné</label>
              <SubscriberSelect
                value={form.subscriber_id}
                onValueChange={(v, label) => {
                  setForm((f) => ({ ...f, subscriber_id: v }));
                  setSubscriberLabel(label ?? '');
                }}
                selectedLabel={
                  editing?.subscriber_number
                    ? `${editing.subscriber_number} — ${editing.subscriber_name ?? ''}`.trim()
                    : undefined
                }
              />
              {editing && form.subscriber_id !== editing.subscriber_id && (
                <p className="text-xs text-status-warning-fg">
                  Le changement d&apos;abonné sera confirmé avant l&apos;enregistrement.
                </p>
              )}
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Numéro installation</label>
              <Input
                disabled={editing ? true : isLoadingCode || Boolean(form.installation_number)}
                placeholder={isLoadingCode ? 'Génération du numéro...' : 'Ex: INST-00013'}
                value={isLoadingCode ? '...' : form.installation_number}
                onChange={!editing && !isLoadingCode ? (e) => setForm((f) => ({ ...f, installation_number: e.target.value })) : undefined}
                className="font-mono"
              />
            </div>
          </div>

          <AddressCascadePicker
            ref={addressRef}
            existingAddresses={existingAddresses}
            defaultExistingId={editing?.address_id ?? null}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Type d&apos;installation</label>
              <select
                value={form.installation_type}
                onChange={(e) => setForm((f) => ({ ...f, installation_type: e.target.value as typeof form.installation_type }))}
                className="input-base"
              >
                <option value="RESIDENTIEL">Résidentiel</option>
                <option value="COMMERCIAL">Commercial</option>
                <option value="INDUSTRIEL">Industriel</option>
                <option value="ADMINISTRATIF">Administratif</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Type de connexion</label>
              <select
                value={form.connection_type}
                onChange={(e) => setForm((f) => ({ ...f, connection_type: e.target.value as typeof form.connection_type }))}
                className="input-base"
              >
                <option value="MONOPHASE">Monophasé</option>
                <option value="TRIPHASE">Triphasé</option>
                <option value="BRANCHEMENT_DIRECT">Branchement direct</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Puissance contractuelle (kVA)</label>
              <Input
                type="number"
                step="any"
                min="0.1"
                placeholder="Ex: 9.2"
                value={form.contracted_power}
                onChange={(e) => setForm((f) => ({ ...f, contracted_power: e.target.value }))}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Date de branchement</label>
              <Input
                type="date"
                value={form.connection_date}
                onChange={(e) => setForm((f) => ({ ...f, connection_date: e.target.value }))}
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
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
                <option value="EN_ATTENTE">En attente</option>
                <option value="RESILIE">Résilié</option>
              </select>
              {editing && form.status !== editing.status && (
                <p className="text-xs text-status-warning-fg">
                  Le changement de statut sera confirmé avant l&apos;enregistrement.
                </p>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">Description</label>
            <textarea
              rows={3}
              placeholder="Détails complémentaires..."
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              className="input-base w-full resize-none"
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
