'use client';

import * as React from 'react';
import { FiPlus, FiSearch, FiAlertTriangle, FiAlertCircle, FiEdit2, FiTrash2, FiX } from 'react-icons/fi';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { useIncidentsStore } from '../../store/incidents.store';
import { useAuthStore, hasModulePermission } from '@/features/auth/store/auth.store';
import { IncidentTypeForm } from './IncidentTypeForm';
import { IncidentTypeDeleteDialog } from './IncidentTypeDeleteDialog';
import type { IncidentType, CreateIncidentTypePayload, UpdateIncidentTypePayload } from '../../types/index';

export function IncidentTypeTable() {
  const currentUser = useAuthStore((s) => s.currentUser);
  const incidentTypes = useIncidentsStore((s) => s.incidentTypes);
  const isLoading = useIncidentsStore((s) => s.isLoading);
  const error = useIncidentsStore((s) => s.error);
  const clearError = useIncidentsStore((s) => s.clearError);
  const fetchIncidentTypes = useIncidentsStore((s) => s.fetchIncidentTypes);
  const createIncidentType = useIncidentsStore((s) => s.createIncidentType);
  const updateIncidentType = useIncidentsStore((s) => s.updateIncidentType);
  const deleteIncidentType = useIncidentsStore((s) => s.deleteIncidentType);

  const canCreate = hasModulePermission(currentUser, 'incidents', 'create');
  const canEdit = hasModulePermission(currentUser, 'incidents', 'edit');
  const canDelete = hasModulePermission(currentUser, 'incidents', 'delete');

  const [search, setSearch] = React.useState('');
  const [showForm, setShowForm] = React.useState(false);
  const [editing, setEditing] = React.useState<IncidentType | null>(null);
  const [typeToDelete, setTypeToDelete] = React.useState<IncidentType | null>(null);

  React.useEffect(() => {
    if (incidentTypes.length === 0) fetchIncidentTypes();
  }, [incidentTypes.length, fetchIncidentTypes]);

  const filtered = incidentTypes.filter((t) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return t.code.toLowerCase().includes(q) || t.name.toLowerCase().includes(q);
  });

  const openCreate = () => {
    setEditing(null);
    setShowForm(true);
  };

  const openEdit = (type: IncidentType) => {
    setEditing(type);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditing(null);
  };

  const handleSubmit = async (payload: CreateIncidentTypePayload | UpdateIncidentTypePayload) => {
    if (editing) {
      await updateIncidentType(editing.id, payload as UpdateIncidentTypePayload);
    } else {
      await createIncidentType(payload as CreateIncidentTypePayload);
    }
    closeForm();
  };

  const handleConfirmDelete = async () => {
    if (!typeToDelete) return;
    try {
      await deleteIncidentType(typeToDelete.id);
    } catch {
      // L'erreur est exposée via le store.
    } finally {
      setTypeToDelete(null);
    }
  };

  return (
    <div className="space-y-4">
      {error && (
        <div className="flex items-start gap-2 rounded-lg bg-status-urgent-bg px-3 py-2 text-sm text-status-urgent-fg">
          <FiAlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span className="flex-1">{error}</span>
          <button
            type="button"
            onClick={clearError}
            className="rounded p-0.5 transition-colors hover:bg-status-urgent-fg/10"
            aria-label="Fermer"
          >
            <FiX className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="flex items-center justify-between gap-4">
        <div className="w-full max-w-sm">
          <Input
            leftIcon={FiSearch} className="h-9"
            placeholder="Rechercher un type d'incident..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        {canCreate && (
          <Button variant="primary" size="sm" onClick={openCreate} className="shrink-0">
            <FiPlus className="h-4 w-4" />
            Nouveau type
          </Button>
        )}
      </div>

      {isLoading && (
        <div className="space-y-2">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="glass-card h-14 animate-pulse bg-muted/50" />
          ))}
        </div>
      )}

      {!isLoading && filtered.length === 0 && (
        <div className="glass-card flex flex-col items-center justify-center py-10 text-center">
          <FiAlertTriangle className="h-10 w-10 text-muted-foreground/40 mb-3" />
          <p className="text-sm text-muted-foreground">Aucun type d&apos;incident trouvé</p>
        </div>
      )}

      {!isLoading && filtered.length > 0 && (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Code</TableHead>
              <TableHead>Libellé</TableHead>
              <TableHead>Actif</TableHead>
              <TableHead className="w-20">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((type) => (
              <TableRow key={type.id}>
                <TableCell className="font-mono text-xs font-medium">{type.code}</TableCell>
                <TableCell className="text-xs">{type.name}</TableCell>
                <TableCell>
                  <span
                    className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                      type.active
                        ? 'bg-status-success-bg text-status-success-fg'
                        : 'bg-muted text-muted-foreground'
                    }`}
                  >
                    {type.active ? 'Actif' : 'Inactif'}
                  </span>
                </TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    {canEdit && (
                      <button
                        onClick={() => openEdit(type)}
                        className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50"
                      >
                        <FiEdit2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                    {canDelete && (
                      <button
                        onClick={() => setTypeToDelete(type)}
                        className="p-1.5 rounded-lg hover:bg-status-urgent-bg text-muted-foreground hover:text-status-urgent-fg transition-colors disabled:opacity-50"
                      >
                        <FiTrash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      {showForm && (
        <IncidentTypeForm editing={editing} onSubmit={handleSubmit} onCancel={closeForm} />
      )}

      {typeToDelete && (
        <IncidentTypeDeleteDialog
          type={typeToDelete}
          onConfirm={handleConfirmDelete}
          onCancel={() => setTypeToDelete(null)}
        />
      )}
    </div>
  );
}