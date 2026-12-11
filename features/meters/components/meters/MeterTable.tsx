'use client';

import * as React from 'react';
import { FiPlus, FiSearch, FiZap, FiEdit2, FiTrash2, FiFileText } from 'react-icons/fi';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { useMetersStore } from '../../store/meters.store';
import { useAuthStore, hasModulePermission } from '@/features/auth/store/auth.store';
import { MeterForm } from './MeterForm';
import { MeterDeleteDialog } from './MeterDeleteDialog';
import type { MeterWithType, CreateMeterPayload, UpdateMeterPayload } from '../../types/index';

const meterStatusConfig = {
  EN_SERVICE: { label: 'En service', className: 'bg-status-success-bg text-status-success-fg' },
  HORS_SERVICE: { label: 'Hors service', className: 'bg-status-urgent-bg text-status-urgent-fg' },
  EN_REPARATION: { label: 'En réparation', className: 'bg-status-active-bg text-status-active-fg' },
  RETIRE: { label: 'Retiré', className: 'bg-muted text-muted-foreground' },
} as const;

export function MeterTable() {
  const currentUser = useAuthStore((s) => s.currentUser);
  const meters = useMetersStore((s) => s.meters);
  const meterTypes = useMetersStore((s) => s.meterTypes);
  const isLoading = useMetersStore((s) => s.isLoading);
  const fetchMeters = useMetersStore((s) => s.fetchMeters);
  const fetchMeterTypes = useMetersStore((s) => s.fetchMeterTypes);
  const createMeter = useMetersStore((s) => s.createMeter);
  const updateMeter = useMetersStore((s) => s.updateMeter);
  const deleteMeter = useMetersStore((s) => s.deleteMeter);
  const generateMeterReport = useMetersStore((s) => s.generateMeterReport);

  const canCreate = hasModulePermission(currentUser, 'meters', 'create');
  const canEdit = hasModulePermission(currentUser, 'meters', 'edit');
  const canDelete = hasModulePermission(currentUser, 'meters', 'delete');

  const [search, setSearch] = React.useState('');
  const [showForm, setShowForm] = React.useState(false);
  const [editing, setEditing] = React.useState<MeterWithType | null>(null);
  const [meterToDelete, setMeterToDelete] = React.useState<MeterWithType | null>(null);
  const [generatingId, setGeneratingId] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (meters.length === 0) fetchMeters();
    if (meterTypes.length === 0) fetchMeterTypes();
  }, [meters.length, meterTypes.length, fetchMeters, fetchMeterTypes]);

  const filtered = meters.filter((m) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      m.meter_number.toLowerCase().includes(q) ||
      (m.reference?.toLowerCase().includes(q) ?? false) ||
      (m.brand?.toLowerCase().includes(q) ?? false)
    );
  });

  const openCreate = () => {
    setEditing(null);
    setShowForm(true);
  };

  const openEdit = (meter: MeterWithType) => {
    setEditing(meter);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditing(null);
  };

  const handleSubmit = async (payload: CreateMeterPayload | UpdateMeterPayload) => {
    if (editing) {
      await updateMeter(editing.id, payload as UpdateMeterPayload);
    } else {
      await createMeter(payload as CreateMeterPayload);
    }
    closeForm();
  };

  const handleConfirmDelete = async () => {
    if (!meterToDelete) return;
    try {
      await deleteMeter(meterToDelete.id);
    } finally {
      setMeterToDelete(null);
    }
  };

  const handleGenerateReport = (meter: MeterWithType) => {
    setGeneratingId(meter.id);
    generateMeterReport(meter.id)
      .catch(() => undefined)
      .finally(() => setGeneratingId(null));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div className="w-full max-w-sm">
          <Input
            leftIcon={FiSearch} className="h-9"
            placeholder="Rechercher un compteur..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        {canCreate && (
          <Button variant="primary" size="sm" onClick={openCreate} className="shrink-0">
            <FiPlus className="h-4 w-4" />
            Nouveau compteur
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
          <FiZap className="h-10 w-10 text-muted-foreground/40 mb-3" />
          <p className="text-sm text-muted-foreground">Aucun compteur trouvé</p>
        </div>
      )}

      {!isLoading && filtered.length > 0 && (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Numéro</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Marque</TableHead>
              <TableHead>Modèle</TableHead>
              <TableHead>Puissance</TableHead>
              <TableHead>Calibre</TableHead>
              <TableHead>Intensité</TableHead>
              <TableHead>Statut</TableHead>
              <TableHead className="w-20">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((meter) => {
              const status = meterStatusConfig[meter.status] ?? meterStatusConfig.EN_SERVICE;
              return (
                <TableRow key={meter.id}>
                  <TableCell className="font-mono text-xs font-medium">{meter.meter_number}</TableCell>
                  <TableCell className="text-xs">{meter.meter_type_name ?? '—'}</TableCell>
                  <TableCell className="text-xs">{meter.brand ?? '—'}</TableCell>
                  <TableCell className="text-xs">{meter.model ?? '—'}</TableCell>
                  <TableCell className="text-xs">{meter.power != null ? `${meter.power} kVA` : '—'}</TableCell>
                  <TableCell className="text-xs">{meter.caliber != null ? `${meter.caliber} A` : '—'}</TableCell>
                  <TableCell className="text-xs">{meter.subscribed_current != null ? `${meter.subscribed_current} A` : '—'}</TableCell>
                  <TableCell>
                    <span className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${status.className}`}>
                      {status.label}
                    </span>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <button
                        onClick={() => handleGenerateReport(meter)}
                        disabled={generatingId === meter.id}
                        className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50"
                        title="Générer le rapport PDF"
                      >
                        <FiFileText className="h-3.5 w-3.5" />
                      </button>
                      {canEdit && (
                        <button
                          onClick={() => openEdit(meter)}
                          className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50"
                        >
                          <FiEdit2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                      {canDelete && (
                        <button
                          onClick={() => setMeterToDelete(meter)}
                          className="p-1.5 rounded-lg hover:bg-status-urgent-bg text-muted-foreground hover:text-status-urgent-fg transition-colors disabled:opacity-50"
                        >
                          <FiTrash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      )}

      {showForm && (
        <MeterForm
          editing={editing}
          meterTypes={meterTypes}
          onSubmit={handleSubmit}
          onCancel={closeForm}
        />
      )}

      {meterToDelete && (
        <MeterDeleteDialog
          meter={meterToDelete}
          onConfirm={handleConfirmDelete}
          onCancel={() => setMeterToDelete(null)}
        />
      )}
    </div>
  );
}