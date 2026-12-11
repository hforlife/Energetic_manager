'use client';

import * as React from 'react';
import { FiEdit2, FiTrash2, FiPlus, FiMapPin } from 'react-icons/fi';
import { Button } from '@/components/ui/button';
import { useLocalisationStore } from '../../store/localisation.store';
import { useAuthStore, hasModulePermission } from '@/features/auth/store/auth.store';
import { RegionForm } from './RegionForm';
import { RegionDeleteDialog } from './RegionDeleteDialog';
import type { ApiError } from '@/lib/api/client';
import type { Region, CreateRegionPayload } from '../../types';

export function RegionTable() {
  const currentUser = useAuthStore((s) => s.currentUser);
  const regions = useLocalisationStore((s) => s.regions);
  const isLoading = useLocalisationStore((s) => s.isLoading);
  const fetchRegions = useLocalisationStore((s) => s.fetchRegions);
  const createRegion = useLocalisationStore((s) => s.createRegion);
  const updateRegion = useLocalisationStore((s) => s.updateRegion);
  const deleteRegion = useLocalisationStore((s) => s.deleteRegion);

  const canCreate = hasModulePermission(currentUser, 'localisation', 'create');
  const canEdit = hasModulePermission(currentUser, 'localisation', 'edit');
  const canDelete = hasModulePermission(currentUser, 'localisation', 'delete');

  const [showForm, setShowForm] = React.useState(false);
  const [editing, setEditing] = React.useState<Region | null>(null);
  const [regionToDelete, setRegionToDelete] = React.useState<Region | null>(null);
  const [deleteError, setDeleteError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (regions.length === 0) fetchRegions();
  }, [regions.length, fetchRegions]);

  const openCreate = () => {
    setEditing(null);
    setShowForm(true);
  };

  const openEdit = (region: Region) => {
    setEditing(region);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditing(null);
  };

  const handleSubmit = async (payload: CreateRegionPayload) => {
    if (editing) {
      await updateRegion(editing.id, payload);
    } else {
      await createRegion(payload);
    }
    closeForm();
  };

  const handleConfirmDelete = async () => {
    if (!regionToDelete) return;
    setDeleteError(null);
    try {
      await deleteRegion(regionToDelete.id);
      setRegionToDelete(null);
    } catch (error) {
      const apiError = error as ApiError;
      setDeleteError(apiError.message || 'La suppression a échoué.');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-foreground">Régions</h3>
          <p className="text-xs text-muted-foreground">
            Référentiel des régions administratives
          </p>
        </div>
        {canCreate && (
          <Button variant="primary" size="sm" onClick={openCreate}>
            <FiPlus className="h-4 w-4" />
            Nouvelle région
          </Button>
        )}
      </div>

      {showForm && (
        <RegionForm editing={editing} onSubmit={handleSubmit} onCancel={closeForm} />
      )}

      {isLoading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="glass-card h-28 animate-pulse bg-muted/50" />
          ))}
        </div>
      )}

      {!isLoading && regions.length === 0 && (
        <div className="glass-card flex flex-col items-center justify-center py-10 text-center">
          <FiMapPin className="h-10 w-10 text-muted-foreground/40 mb-3" />
          <p className="text-sm text-muted-foreground">Aucune région enregistrée</p>
        </div>
      )}

      {!isLoading && regions.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {regions.map((region) => (
            <div key={region.id} className="glass-card group relative">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-secondary/10 text-secondary">
                    <FiMapPin className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-foreground truncate">
                      {region.name}
                    </p>
                    <span className="inline-block mt-0.5 rounded-md bg-secondary/10 px-2 py-0.5 text-xs font-bold text-secondary">
                      {region.code}
                    </span>
                  </div>
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  {canEdit && (
                    <Button variant="ghost" size="icon" onClick={() => openEdit(region)}>
                      <FiEdit2 className="h-4 w-4" />
                    </Button>
                  )}
                  {canDelete && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => {
                        setDeleteError(null);
                        setRegionToDelete(region);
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

      {regionToDelete && (
        <RegionDeleteDialog
          region={regionToDelete}
          error={deleteError}
          onConfirm={handleConfirmDelete}
          onCancel={() => {
            setDeleteError(null);
            setRegionToDelete(null);
          }}
        />
      )}
    </div>
  );
}
