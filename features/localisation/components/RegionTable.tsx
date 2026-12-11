'use client';

import * as React from 'react';
import { FiEdit2, FiTrash2, FiPlus } from 'react-icons/fi';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useLocalisationStore } from '../store/localisation.store';
import { useAuthStore, hasModulePermission } from '@/features/auth/store/auth.store';
import type { ApiError } from '@/lib/api/client';
import type { Region, CreateRegionPayload } from '../types';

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
  const [form, setForm] = React.useState<CreateRegionPayload>({ code: '', name: '' });
  const [regionToDelete, setRegionToDelete] = React.useState<Region | null>(null);
  const [deleteError, setDeleteError] = React.useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  React.useEffect(() => {
    if (regions.length === 0) fetchRegions();
  }, [regions.length, fetchRegions]);

  const openCreate = () => {
    setEditing(null);
    setForm({ code: '', name: '' });
    setShowForm(true);
  };

  const openEdit = (region: Region) => {
    setEditing(region);
    setForm({ code: region.code, name: region.name });
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditing(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      if (editing) {
        await updateRegion(editing.id, form);
      } else {
        await createRegion(form);
      }
      closeForm();
    } finally {
      setIsSubmitting(false);
    }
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
        <form onSubmit={handleSubmit} className="card-base space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Code</label>
              <Input
                placeholder="Ex: KY"
                value={form.code}
                onChange={(e) => setForm((f) => ({ ...f, code: e.target.value }))}
                required
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Nom</label>
              <Input
                placeholder="Ex: Kayes"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                required
              />
            </div>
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

      <div className="card-base p-0 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Code</TableHead>
              <TableHead>Nom</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading && (
              <TableRow>
                <TableCell colSpan={3} className="text-center text-muted-foreground py-8">
                  Chargement...
                </TableCell>
              </TableRow>
            )}
            {!isLoading && regions.length === 0 && (
              <TableRow>
                <TableCell colSpan={3} className="text-center text-muted-foreground py-8">
                  Aucune région enregistrée
                </TableCell>
              </TableRow>
            )}
            {!isLoading &&
              regions.map((region) => (
                <TableRow key={region.id}>
                  <TableCell className="font-medium">{region.code}</TableCell>
                  <TableCell>{region.name}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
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
                  </TableCell>
                </TableRow>
              ))}
          </TableBody>
        </Table>
      </div>

      {regionToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="card-base w-full max-w-sm space-y-4">
            <h3 className="font-semibold text-foreground">Supprimer cette région ?</h3>
            <p className="text-sm text-muted-foreground">
              "{regionToDelete.name}" et toutes ses villes/communes/quartiers rattachés seront supprimés (cascade).
            </p>
            {deleteError && (
              <div className="rounded-lg bg-status-urgent-bg p-3 text-sm text-status-urgent-fg">
                {deleteError}
              </div>
            )}
            <div className="flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => {
                  setDeleteError(null);
                  setRegionToDelete(null);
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