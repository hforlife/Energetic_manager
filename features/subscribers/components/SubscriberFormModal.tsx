'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AddressCascadePicker, type AddressPickerHandle } from '@/features/localisation/components/AddressCascadePicker';
import { useSubscribersStore } from '../store/subscribers.store';
import type { SubscriberWithAddresses, CreateSubscriberPayload, UpdateSubscriberPayload } from '../types/subscriber.types';

interface SubscriberFormModalProps {
  editing: SubscriberWithAddresses | null;
  onSubmit: (payload: CreateSubscriberPayload | UpdateSubscriberPayload, addressId?: string) => Promise<void>;
  onCancel: () => void;
}

export function SubscriberFormModal({ editing, onSubmit, onCancel }: SubscriberFormModalProps) {
  const fetchNextSubscriberNumber = useSubscribersStore((s) => s.fetchNextSubscriberNumber);
  const isLoadingCode = useSubscribersStore((s) => s.isLoadingCode);
  const [form, setForm] = React.useState({
    customer_type: editing?.customer_type ?? 'PARTICULIER' as const,
    first_name: editing?.first_name ?? '',
    last_name: editing?.last_name ?? '',
    gender: editing?.gender ?? '' as string,
    phone: editing?.phone ?? '',
    email: editing?.email ?? '',
    id_document: editing?.id_document ?? '',
    account_status: editing?.account_status ?? 'ACTIF' as const,
    subscriber_number: editing?.subscriber_number ?? '',
  });
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const addressRef = React.useRef<AddressPickerHandle>(null);

  React.useEffect(() => {
    if (editing) return;
    let active = true;
    fetchNextSubscriberNumber()
      .then((code) => {
        if (active) setForm((f) => ({ ...f, subscriber_number: code }));
      })
      .catch(() => {
        // Repli : le champ reste saisissable si l'API échoue.
      });
    return () => { active = false; };
  }, [editing, fetchNextSubscriberNumber]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const addressId = !editing ? await addressRef.current?.resolve() ?? undefined : undefined;
      const payload = {
        ...form,
        gender: form.gender || null,
        phone: form.phone || null,
        email: form.email || null,
        id_document: form.id_document || null,
      };
      await onSubmit(payload as CreateSubscriberPayload | UpdateSubscriberPayload, addressId);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
        <div className="glass-modal w-full max-w-lg max-h-[90vh] overflow-y-auto space-y-5 p-5">
          <h3 className="text-lg font-semibold text-foreground">
            {editing ? 'Modifier l\'abonné' : 'Nouvel abonné'}
          </h3>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">Prénom</label>
                <Input
                  placeholder="Ex: Amadou"
                  value={form.first_name}
                  onChange={(e) => setForm((f) => ({ ...f, first_name: e.target.value }))}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">Nom</label>
                <Input
                  placeholder="Ex: Niaré"
                  value={form.last_name}
                  onChange={(e) => setForm((f) => ({ ...f, last_name: e.target.value }))}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">Numéro abonné</label>
                <Input
                  disabled={editing ? true : isLoadingCode || Boolean(form.subscriber_number)}
                  placeholder={isLoadingCode ? 'Génération du numéro...' : 'Ex: ABN-000013'}
                  value={isLoadingCode ? '...' : form.subscriber_number}
                  onChange={!editing && !isLoadingCode ? (e) => setForm((f) => ({ ...f, subscriber_number: e.target.value})) : undefined}
                  className="font-mono"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">Genre</label>
                <select
                  value={form.gender}
                  onChange={(e) => setForm((f) => ({ ...f, gender: e.target.value }))}
                  className="input-base"
                >
                  <option value="">Non spécifié</option>
                  <option value="M">Masculin</option>
                  <option value="F">Féminin</option>
                  <option value="AUTRE">Autre</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">Type de client</label>
                <select
                  value={form.customer_type}
                  onChange={(e) => setForm((f) => ({ ...f, customer_type: e.target.value as typeof form.customer_type }))}
                  className="input-base"
                >
                  <option value="PARTICULIER">Particulier</option>
                  <option value="ENTREPRISE">Entreprise</option>
                  <option value="ADMINISTRATION">Administration</option>
                  <option value="ONG">ONG</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">Statut du compte</label>
                <select
                  value={form.account_status}
                  onChange={(e) => setForm((f) => ({ ...f, account_status: e.target.value as typeof form.account_status }))}
                  className="input-base"
                >
                  <option value="ACTIF">Actif</option>
                  <option value="INACTIF">Inactif</option>
                  <option value="SUSPENDU">Suspendu</option>
                  <option value="RESILIE">Résilié</option>
                  <option value="BLOQUE">Bloqué</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Téléphone</label>
              <Input
                placeholder="Ex: +223 76 10 20 30"
                value={form.phone}
                onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Email</label>
              <Input
                type="email"
                placeholder="Ex: amadou.niare@gmail.com"
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              />
            </div>

            {!editing && (
              <AddressCascadePicker ref={addressRef} label="Adresse du nouvel abonné" />
            )}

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
    </>
  );
}
