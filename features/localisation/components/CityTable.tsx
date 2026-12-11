'use client';

import * as React from 'react';
import { FiEdit2, FiTrash2, FiPlus, FiMapPin, FiAlertTriangle } from 'react-icons/fi';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { RegionSelect } from './RegionSelect';
import { useLocalisationStore } from '../store/localisation.store';
import { useAuthStore, hasModulePermission } from '@/features/auth/store/auth.store';
import type { ApiError } from '@/lib/api/client';
import type { City, CreateCityPayload } from '../types';

export function CityTable() {
  const currentUser = useAuthStore((s) => s.currentUser);
  const cities = useLocalisationStore((s) => s.cities);
  const isLoading = useLocalisationStore((s) => s.isLoading);
  const selectedRegionId = useLocalisationStore((s) => s.selectedRegionId);
  const selectRegion = useLocalisationStore((s) => s.selectRegion);
  const createCity = useLocalisationStore((s) => s.createCity);
  const updateCity = useLocalisationStore((s) => s.updateCity);
  const deleteCity = useLocalisationStore((s) => s.deleteCity);

  const canCreate = hasModulePermission(currentUser, 'localisation', 'create');
  const canEdit = hasModulePermission(currentUser, 'localisation', 'edit');
  const canDelete = hasModulePermission(currentUser, 'localisation', 'delete');

  const [showForm, setShowForm] = React.useState(false);
  const [editing, setEditing] = React.useState<City | null>(null);
  const [name, setName] = React.useState('');
  const [cityToDelete, setCityToDelete] = React.useState<City | null>(null);
  const [deleteError, setDeleteError] = React.useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const openCreate = () => {
    setEditing(null);
    setName('');
    setShowForm(true);
  };

  const openEdit = (city: City) => {
    setEditing(city);
    setName(city.name);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditing(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRegionId) return;
    setIsSubmitting(true);
    try {
      const payload: CreateCityPayload = { region_id: selectedRegionId, name };
      if (editing) {
        await updateCity(editing.id, payload);
      } else {
        await createCity(payload);
      }
      closeForm();
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!cityToDelete) return;
    setDeleteError(null);
    try {
      await deleteCity(cityToDelete.id);
      setCityToDelete(null);
    } catch (error) {
      const apiError = error as ApiError;
      setDeleteError(apiError.message || 'La suppression a échoué.');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-semibold text-foreground">Villes</h3>
          <p className="text-xs text-muted-foreground">
            Sélectionnez une région pour gérer ses villes
          </p>
        </div>
        {canCreate && (
          <Button
            variant="primary"
            size="sm"
            onClick={openCreate}
            disabled={!selectedRegionId}
          >
            <FiPlus className="h-4 w-4" />
            Nouvelle ville
          </Button>
        )}
      </div>

      <div className="max-w-xs">
        <RegionSelect
          value={selectedRegionId}
          onChange={(id) => selectRegion(id)}
        />
      </div>

      {showForm && selectedRegionId && (
        <form onSubmit={handleSubmit} className="card-base space-y-4">
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">Nom</label>
            <Input
              placeholder="Ex: Bamako"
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

      {!selectedRegionId && (
        <div className="glass-card flex flex-col items-center justify-center py-10 text-center">
          <FiMapPin className="h-10 w-10 text-muted-foreground/40 mb-3" />
          <p className="text-sm text-muted-foreground">Sélectionnez une région ci-dessus</p>
        </div>
      )}

      {selectedRegionId && isLoading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="glass-card h-24 animate-pulse bg-muted/50" />
          ))}
        </div>
      )}

      {selectedRegionId && !isLoading && cities.length === 0 && (
        <div className="glass-card flex flex-col items-center justify-center py-10 text-center">
          <FiMapPin className="h-10 w-10 text-muted-foreground/40 mb-3" />
          <p className="text-sm text-muted-foreground">Aucune ville pour cette région</p>
        </div>
      )}

      {selectedRegionId && !isLoading && cities.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {cities.map((city) => (
            <div key={city.id} className="glass-card group relative">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-tertiary/10 text-tertiary">
                    <FiMapPin className="h-4 w-4" />
                  </div>
                  <p className="text-sm font-semibold text-foreground truncate">{city.name}</p>
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                  {canEdit && (
                    <Button variant="ghost" size="icon" onClick={() => openEdit(city)}>
                      <FiEdit2 className="h-4 w-4" />
                    </Button>
                  )}
                  {canDelete && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => {
                        setDeleteError(null);
                        setCityToDelete(city);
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

      {cityToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="glass-modal w-full max-w-sm space-y-4 p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-status-urgent-bg text-status-urgent-fg">
                <FiAlertTriangle className="h-5 w-5" />
              </div>
              <h3 className="font-semibold text-foreground">Supprimer cette ville ?</h3>
            </div>
            <p className="text-sm text-muted-foreground">
              &quot;{cityToDelete.name}&quot; et ses communes/quartiers rattachés seront supprimés (cascade).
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
                  setCityToDelete(null);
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
