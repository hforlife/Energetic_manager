'use client';

import * as React from 'react';
import { FiUsers, FiSearch, FiEdit2, FiTrash2, FiPlus, FiFileText } from 'react-icons/fi';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { useSubscribersStore } from '../store/subscribers.store';
import { useAuthStore, hasModulePermission } from '@/features/auth/store/auth.store';
import { SubscriberFormModal } from './SubscriberFormModal';
import type { SubscriberWithAddresses, CreateSubscriberPayload, UpdateSubscriberPayload } from '../types/subscriber.types';

const accountStatusConfig = {
  ACTIF: { label: 'Actif', className: 'bg-status-success-bg text-status-success-fg' },
  INACTIF: { label: 'Inactif', className: 'bg-muted text-muted-foreground' },
  SUSPENDU: { label: 'Suspendu', className: 'bg-status-urgent-bg text-status-urgent-fg' },
  RESILIE: { label: 'Résilié', className: 'bg-status-urgent-bg text-status-urgent-fg' },
  BLOQUE: { label: 'Bloqué', className: 'bg-status-urgent-bg text-status-urgent-fg' },
} as const;

const customerTypeConfig = {
  PARTICULIER: 'Particulier',
  ENTREPRISE: 'Entreprise',
  ADMINISTRATION: 'Administration',
  ONG: 'ONG',
} as const;

export function AbonnesView() {
  const currentUser = useAuthStore((s) => s.currentUser);
  const subscribers = useSubscribersStore((s) => s.subscribers);
  const isLoading = useSubscribersStore((s) => s.isLoading);
  const fetchSubscribers = useSubscribersStore((s) => s.fetchSubscribers);
  const createSubscriber = useSubscribersStore((s) => s.createSubscriber);
  const updateSubscriber = useSubscribersStore((s) => s.updateSubscriber);
  const attachSubscriberAddress = useSubscribersStore((s) => s.attachSubscriberAddress);
  const deleteSubscriber = useSubscribersStore((s) => s.deleteSubscriber);
  const generateSubscriberReport = useSubscribersStore((s) => s.generateSubscriberReport);

  const canView = hasModulePermission(currentUser, 'subscribers', 'view');
  const canCreate = hasModulePermission(currentUser, 'subscribers', 'create');
  const canUpdate = hasModulePermission(currentUser, 'subscribers', 'update');
  const canDelete = hasModulePermission(currentUser, 'subscribers', 'delete');
  const canManageActions = canView || canCreate || canUpdate || canDelete;
  const [search, setSearch] = React.useState('');
  const [showForm, setShowForm] = React.useState(false);
  const [editing, setEditing] = React.useState<SubscriberWithAddresses | null>(null);
  const [subToDelete, setSubToDelete] = React.useState<SubscriberWithAddresses | null>(null);
  const [generatingId, setGeneratingId] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (subscribers.length === 0) fetchSubscribers();
  }, [subscribers.length, fetchSubscribers]);

  const filtered = subscribers.filter((s) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      s.subscriber_number.toLowerCase().includes(q) ||
      s.first_name.toLowerCase().includes(q) ||
      s.last_name.toLowerCase().includes(q) ||
      s.email?.toLowerCase().includes(q)
    );
  });

  const openCreate = () => {
    setEditing(null);
    setShowForm(true);
  };

  const openEdit = (sub: SubscriberWithAddresses) => {
    setEditing(sub);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditing(null);
  };

  const handleSubmit = async (payload: CreateSubscriberPayload | UpdateSubscriberPayload, addressId?: string) => {
    if (editing) {
      await updateSubscriber(editing.id, payload as UpdateSubscriberPayload);
    } else {
      const created = await createSubscriber(payload as CreateSubscriberPayload);
      if (addressId) {
        await attachSubscriberAddress(created.id, addressId);
      }
    }
    closeForm();
  };

  const handleConfirmDelete = async () => {
    if (!subToDelete) return;
    try {
      await deleteSubscriber(subToDelete.id);
    } finally {
      setSubToDelete(null);
    }
  };

  const handleGenerateReport = (sub: SubscriberWithAddresses) => {
    setGeneratingId(sub.id);
    generateSubscriberReport(sub.id)
      .catch(() => undefined)
      .finally(() => setGeneratingId(null));
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl shrink-0 bg-secondary/10 text-secondary">
          <FiUsers className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-xl font-semibold text-foreground">Abonnés</h1>
          <p className="text-sm text-muted-foreground">
            Gestion des abonnés et de leurs comptes
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-4">
        <div className="w-full max-w-sm">
          <Input
            leftIcon={FiSearch} className="h-9"
            placeholder="Rechercher un abonné..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        {canCreate && (
          <Button variant="primary" onClick={openCreate} className="shrink-0">
            <FiPlus className="h-4 w-4" />
            Nouvel abonné
          </Button>
        )}
      </div>

      {isLoading && (
        <div className="space-y-2">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="glass-card h-14 animate-pulse bg-muted/50" />
          ))}
        </div>
      )}

      {!isLoading && filtered.length === 0 && (
        <div className="glass-card flex flex-col items-center justify-center py-10 text-center">
          <FiUsers className="h-10 w-10 text-muted-foreground/40 mb-3" />
          <p className="text-sm text-muted-foreground">Aucun abonné trouvé</p>
        </div>
      )}

      {!isLoading && filtered.length > 0 && (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Numéro</TableHead>
              <TableHead>Nom complet</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Téléphone</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Adresse</TableHead>
              <TableHead>Statut</TableHead>
              {canManageActions && <TableHead className="w-20">Actions</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((sub) => {
              const status = accountStatusConfig[sub.account_status] ?? accountStatusConfig.ACTIF;
              const primaryAddr = sub.addresses.find((a) => a.is_primary)?.address_line;
              return (
                <TableRow key={sub.id}>
                  <TableCell className="font-mono text-xs">{sub.subscriber_number}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-secondary/10 text-secondary text-xs font-bold">
                        {sub.first_name.charAt(0)}{sub.last_name.charAt(0)}
                      </div>
                      <span className="font-medium">{sub.first_name} {sub.last_name}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="inline-block rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold text-muted-foreground">
                      {customerTypeConfig[sub.customer_type] ?? sub.customer_type}
                    </span>
                  </TableCell>
                  <TableCell className="text-xs">{sub.phone ?? '—'}</TableCell>
                  <TableCell className="text-xs truncate max-w-[180px]">{sub.email ?? '—'}</TableCell>
                  <TableCell className="text-xs truncate max-w-[200px]">{primaryAddr ?? '—'}</TableCell>
                  <TableCell>
                    <span className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${status.className}`}>
                      {status.label}
                    </span>
                  </TableCell>
                  {canManageActions && (
                  <TableCell>
                    <div className="flex gap-1">
                      {canView && (
                        <button
                          onClick={() => handleGenerateReport(sub)}
                          disabled={generatingId === sub.id}
                          className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50"
                          title="Générer le rapport PDF"
                        >
                          <FiFileText className="h-3.5 w-3.5" />
                        </button>
                      )}
                      {canUpdate && (
                        <button
                          onClick={() => openEdit(sub)}
                          className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                        >
                          <FiEdit2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                      {canDelete && (
                        <button
                          onClick={() => setSubToDelete(sub)}
                          className="p-1.5 rounded-lg hover:bg-status-urgent-bg text-muted-foreground hover:text-status-urgent-fg transition-colors"
                        >
                          <FiTrash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </TableCell>
                  )}
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      )}

      {showForm && (
        <SubscriberFormModal
          editing={editing}
          onSubmit={handleSubmit}
          onCancel={closeForm}
        />
      )}

      {subToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="glass-modal w-full max-w-sm space-y-4 p-5">
            <h3 className="font-semibold text-foreground">Supprimer cet abonné ?</h3>
            <p className="text-sm text-muted-foreground">
              &quot;{subToDelete.first_name} {subToDelete.last_name}&quot; ({subToDelete.subscriber_number}) sera définitivement supprimé.
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <Button variant="outline" onClick={() => setSubToDelete(null)}>
                Annuler
              </Button>
              <Button variant="destructive" onClick={handleConfirmDelete} disabled={!canDelete}>
                Supprimer
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
