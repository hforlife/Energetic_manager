'use client';

import * as React from 'react';
import { FiPlus, FiSearch, FiList, FiEdit2, FiTrash2 } from 'react-icons/fi';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { useMissionsStore } from '../../store/missions.store';
import { useAuthStore, hasModulePermission } from '@/features/auth/store/auth.store';import { MissionTypeForm } from './MissionTypeForm';
import { MissionTypeDeleteDialog } from './MissionTypeDeleteDialog';
import type { MissionType, CreateMissionTypePayload, UpdateMissionTypePayload } from '../../types/index';

export function MissionTypeTable() {
  const currentUser = useAuthStore((s) => s.currentUser);
  const missionTypes = useMissionsStore((s) => s.missionTypes);
  const isLoading = useMissionsStore((s) => s.isLoading);
  const fetchMissionTypes = useMissionsStore((s) => s.fetchMissionTypes);
  const createMissionType = useMissionsStore((s) => s.createMissionType);
  const updateMissionType = useMissionsStore((s) => s.updateMissionType);
  const deleteMissionType = useMissionsStore((s) => s.deleteMissionType);

  const canCreate = hasModulePermission(currentUser, 'missions', 'create');
  const canEdit = hasModulePermission(currentUser, 'missions', 'edit');
  const canDelete = hasModulePermission(currentUser, 'missions', 'delete');

  const [search, setSearch] = React.useState('');
  const [showForm, setShowForm] = React.useState(false);
  const [editing, setEditing] = React.useState<MissionType | null>(null);
  const [typeToDelete, setTypeToDelete] = React.useState<MissionType | null>(null);

  React.useEffect(() => {
    if (missionTypes.length === 0) fetchMissionTypes();
  }, [missionTypes.length, fetchMissionTypes]);

  const filtered = missionTypes.filter((t) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return t.code.toLowerCase().includes(q) || t.name.toLowerCase().includes(q);
  });

  const openCreate = () => {
    setEditing(null);
    setShowForm(true);
  };

  const openEdit = (type: MissionType) => {
    setEditing(type);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditing(null);
  };

  const handleSubmit = async (payload: CreateMissionTypePayload | UpdateMissionTypePayload) => {
    if (editing) {
      await updateMissionType(editing.id, payload as UpdateMissionTypePayload);
    } else {
      await createMissionType(payload as CreateMissionTypePayload);
    }
    closeForm();
  };

  const handleConfirmDelete = () => {
    if (!typeToDelete) return;
    deleteMissionType(typeToDelete.id)
      .catch(() => undefined)
      .finally(() => setTypeToDelete(null));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div className="w-full max-w-sm">
          <Input
            leftIcon={FiSearch} className="h-9"
            placeholder="Rechercher un type de mission..."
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
          <FiList className="h-10 w-10 text-muted-foreground/40 mb-3" />
          <p className="text-sm text-muted-foreground">Aucun type de mission trouvé</p>
        </div>
      )}

      {!isLoading && filtered.length > 0 && (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Code</TableHead>
              <TableHead>Libellé</TableHead>
              <TableHead className="w-20">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((type) => (
              <TableRow key={type.id}>
                <TableCell className="font-mono text-xs font-medium">{type.code}</TableCell>
                <TableCell className="text-xs">{type.name}</TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    {canEdit && (
                      <button
                        onClick={() => openEdit(type)}
                        className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                      >
                        <FiEdit2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                    {canDelete && (
                      <button
                        onClick={() => setTypeToDelete(type)}
                        className="p-1.5 rounded-lg hover:bg-status-urgent-bg text-muted-foreground hover:text-status-urgent-fg transition-colors"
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
        <MissionTypeForm editing={editing} onSubmit={handleSubmit} onCancel={closeForm} />
      )}

      {typeToDelete && (
        <MissionTypeDeleteDialog
          type={typeToDelete}
          onConfirm={handleConfirmDelete}
          onCancel={() => setTypeToDelete(null)}
        />
      )}
    </div>
  );
}