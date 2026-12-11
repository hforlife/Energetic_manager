'use client';

import * as React from 'react';
import { FiEdit2, FiTrash2, FiPlus, FiMapPin, FiAlertTriangle } from 'react-icons/fi';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { RegionSelect } from './RegionSelect';
import { CitySelect } from './CitySelect';
import { CommuneSelect } from './CommuneSelect';
import { useLocalisationStore } from '../store/localisation.store';
import { useAuthStore, hasModulePermission } from '@/features/auth/store/auth.store';
import type { ApiError } from '@/lib/api/client';
import type { Neighborhood, CreateNeighborhoodPayload } from '../types';

export function NeighborhoodTable() {
  const currentUser = useAuthStore((s) => s.currentUser);
  const neighborhoods = useLocalisationStore((s) => s.neighborhoods);
  const isLoading = useLocalisationStore((s) => s.isLoading);
  const selectedRegionId = useLocalisationStore((s) => s.selectedRegionId);
  const selectedCityId = useLocalisationStore((s) => s.selectedCityId);
  const selectedCommuneId = useLocalisationStore((s) => s.selectedCommuneId);
  const selectRegion = useLocalisationStore((s) => s.selectRegion);
  const selectCity = useLocalisationStore((s) => s.selectCity);
  const selectCommune = useLocalisationStore((s) => s.selectCommune);
  const createNeighborhood = useLocalisationStore((s) => s.createNeighborhood);
  const updateNeighborhood = useLocalisationStore((s) => s.updateNeighborhood);
  const deleteNeighborhood = useLocalisationStore((s) => s.deleteNeighborhood);

  const canCreate = hasModulePermission(currentUser, 'localisation', 'create');
  const canEdit = hasModulePermission(currentUser, 'localisation', 'edit');
  const canDelete = hasModulePermission(currentUser, 'localisation', 'delete');

  const [showForm, setShowForm] = React.useState(false);
  const [editing, setEditing] = React.useState<Neighborhood | null>(null);
  const [name, setName] = React.useState('');
  const [neighborhoodToDelete, setNeighborhoodToDelete] = React.useState<Neighborhood | null>(null);
  const [deleteError, setDeleteError] = React.useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const openCreate = () => {
    setEditing(null);
    setName('');
    setShowForm(true);
  };

  const openEdit = (neighborhood: Neighborhood) => {
    setEditing(neighborhood);
    setName(neighborhood.name);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditing(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCommuneId) return;
    setIsSubmitting(true);
    try {
      const payload: CreateNeighborhoodPayload = {
        commune_id: selectedCommuneId,
        name,
      };
      if (editing) {
        await updateNeighborhood(editing.id, payload);
      } else {
        await createNeighborhood(payload);
      }
      closeForm();
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!neighborhoodToDelete) return;
    setDeleteError(null);
    try {
      await deleteNeighborhood(neighborhoodToDelete.id);
      setNeighborhoodToDelete(null);
    } catch (error) {
      const apiError = error as ApiError;
      setDeleteError(apiError.message || 'La suppression a échoué.');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-semibold text-foreground">Quartiers</h3>
          <p className="text-xs text-muted-foreground">
            Sélectionnez région, ville puis commune
          </p>
        </div>
        {canCreate && (
          <Button
            variant="primary"
            size="sm"
            onClick={openCreate}
            disabled={!selectedCommuneId}
          >
            <FiPlus className="h-4 w-4" />
            Nouveau quartier
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 max-w-3xl">
        <RegionSelect value={selectedRegionId} onChange={(id) => selectRegion(id)} />
        <CitySelect
          regionId={selectedRegionId}
          value={selectedCityId}
          onChange={(id) => selectCity(id)}
        />
        <CommuneSelect
          cityId={selectedCityId}
          value={selectedCommuneId}
          onChange={(id) => selectCommune(id)}
        />
      </div>

      {showForm && selectedCommuneId && (
        <form onSubmit={handleSubmit} className="card-base space-y-4">
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">Nom</label>
            <Input
              placeholder="Ex: Hippodrome"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={closeForm}>
              Annuler
            </Button>
            <Button type="submit" variant="primary" isLoading={isSubmitting}>
              {editing ? 'Mettre à jour' : 'Créer'}
            </Button>
          </div>
        </form>
      )}

      {!selectedCommuneId && (
        <div className="glass-card flex flex-col items-center justify-center py-10 text-center">
          <FiMapPin className="h-10 w-10 text-muted-foreground/40 mb-3" />
          <p className="text-sm text-muted-foreground">Sélectionnez région, ville et commune ci-dessus</p>
        </div>
      )}

      {selectedCommuneId && isLoading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="glass-card h-24 animate-pulse bg-muted/50" />
          ))}
        </div>
      )}

      {selectedCommuneId && !isLoading && neighborhoods.length === 0 && (
        <div className="glass-card flex flex-col items-center justify-center py-10 text-center">
          <FiMapPin className="h-10 w-10 text-muted-foreground/40 mb-3" />
          <p className="text-sm text-muted-foreground">Aucun quartier pour cette commune</p>
        </div>
      )}

      {selectedCommuneId && !isLoading && neighborhoods.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {neighborhoods.map((neighborhood) => (
            <div key={neighborhood.id} className="glass-card group relative">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-success-bg text-success-fg"
                       style={{ backgroundColor: 'var(--status-success-bg)', color: 'var(--status-success-fg)' }}>
                    <FiMapPin className="h-4 w-4" />
                  </div>
                  <p className="text-sm font-semibold text-foreground truncate">{neighborhood.name}</p>
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                  {canEdit && (
                    <Button variant="ghost" size="icon" onClick={() => openEdit(neighborhood)}>
                      <FiEdit2 className="h-4 w-4" />
                    </Button>
                  )}
                  {canDelete && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => {
                        setDeleteError(null);
                        setNeighborhoodToDelete(neighborhood);
                      }}
                      className="text-status-urgent-fg hover:bg-status-urgent-bg"
                    >
                      <FiTrash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {neighborhoodToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="glass-modal w-full max-w-sm space-y-4 p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-status-urgent-bg text-status-urgent-fg">
                <FiAlertTriangle className="h-5 w-5" />
              </div>
              <h3 className="font-semibold text-foreground">Supprimer ce quartier ?</h3>
            </div>
            <p className="text-sm text-muted-foreground">
              &quot;{neighborhoodToDelete.name}&quot; sera définitivement supprimé.
            </p>
            {deleteError && (
              <div className="rounded-lg bg-status-urgent-bg p-3 text-sm text-status-urgent-fg">
                {deleteError}
              </div>
            )}
            <div className="flex justify-end gap-3 pt-2">
              <Button
                variant="outline"
                onClick={() => {
                  setDeleteError(null);
                  setNeighborhoodToDelete(null);
                }}
              >
                Annuler
              </Button>
              <Button variant="destructive" onClick={handleConfirmDelete}>
                Supprimer
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
