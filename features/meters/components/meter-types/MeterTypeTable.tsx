'use client';

import * as React from 'react';
import { FiPlus, FiSearch, FiCpu, FiEdit2, FiTrash2 } from 'react-icons/fi';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { useMetersStore } from '../../store/meters.store';
import { useAuthStore, hasModulePermission } from '@/features/auth/store/auth.store';
import { MeterTypeForm } from './MeterTypeForm';
import { MeterTypeDeleteDialog } from './MeterTypeDeleteDialog';
import type { MeterType, CreateMeterTypePayload, UpdateMeterTypePayload } from '../../types/index';

export function MeterTypeTable() {
  const currentUser = useAuthStore((s) => s.currentUser);
  const meterTypes = useMetersStore((s) => s.meterTypes);
  const isLoading = useMetersStore((s) => s.isLoading);
  const fetchMeterTypes = useMetersStore((s) => s.fetchMeterTypes);
  const createMeterType = useMetersStore((s) => s.createMeterType);
  const updateMeterType = useMetersStore((s) => s.updateMeterType);
  const deleteMeterType = useMetersStore((s) => s.deleteMeterType);

  const canCreate = hasModulePermission(currentUser, 'meters', 'create');
  const canEdit = hasModulePermission(currentUser, 'meters', 'edit');
  const canDelete = hasModulePermission(currentUser, 'meters', 'delete');

  const [search, setSearch] = React.useState('');
  const [showForm, setShowForm] = React.useState(false);
  const [editing, setEditing] = React.useState<MeterType | null>(null);
  const [typeToDelete, setTypeToDelete] = React.useState<MeterType | null>(null);

  React.useEffect(() => {
    if (meterTypes.length === 0) fetchMeterTypes();
  }, [meterTypes.length, fetchMeterTypes]);

  const filtered = meterTypes.filter((t) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return t.name.toLowerCase().includes(q) || t.code.toLowerCase().includes(q);
  });

  const openCreate = () => {
    setEditing(null);
    setShowForm(true);
  };

  const openEdit = (type: MeterType) => {
    setEditing(type);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditing(null);
  };

  const handleSubmit = async (payload: CreateMeterTypePayload | UpdateMeterTypePayload) => {
    if (editing) {
      await updateMeterType(editing.id, payload as UpdateMeterTypePayload);
    } else {
      await createMeterType(payload as CreateMeterTypePayload);
    }
    closeForm();
  };

  const handleConfirmDelete = async () => {
    if (!typeToDelete) return;
    try {
      await deleteMeterType(typeToDelete.id);
    } finally {
      setTypeToDelete(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div className="w-full max-w-sm">
          <Input
            leftIcon={FiSearch} className="h-9"
            placeholder="Rechercher un type..."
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
          {[1, 2, 3].map((i) => (
            <div key={i} className="glass-card h-14 animate-pulse bg-muted/50" />
          ))}
        </div>
      )}

      {!isLoading && filtered.length === 0 && (
        <div className="glass-card flex flex-col items-center justify-center py-10 text-center">
          <FiCpu className="h-10 w-10 text-muted-foreground/40 mb-3" />
          <p className="text-sm text-muted-foreground">Aucun type de compteur trouvé</p>
        </div>
      )}

      {!isLoading && filtered.length > 0 && (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Code</TableHead>
              <TableHead>Nom</TableHead>
              <TableHead>Technologie</TableHead>
              <TableHead className="w-20">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((type) => (
              <TableRow key={type.id}>
                <TableCell>
                  <span className="inline-block rounded-md bg-secondary/10 px-2 py-0.5 text-xs font-bold text-secondary">
                    {type.code}
                  </span>
                </TableCell>
                <TableCell className="font-medium">{type.name}</TableCell>
                <TableCell className="text-xs">{type.technology ?? '—'}</TableCell>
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
        <MeterTypeForm editing={editing} onSubmit={handleSubmit} onCancel={closeForm} />
      )}

      {typeToDelete && (
        <MeterTypeDeleteDialog
          meterType={typeToDelete}
          onConfirm={handleConfirmDelete}
          onCancel={() => setTypeToDelete(null)}
        />
      )}
    </div>
  );
}