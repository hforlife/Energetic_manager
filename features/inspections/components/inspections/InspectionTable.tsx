'use client';

import * as React from 'react';
import { FiPlus, FiSearch, FiTool, FiEdit2, FiTrash2, FiCheckSquare, FiAlertTriangle, FiX, FiFileText } from 'react-icons/fi';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { useInspectionsStore } from '../../store/inspections.store';
import { useAuthStore, hasModulePermission } from '@/features/auth/store/auth.store';import { InspectionForm } from './InspectionForm';
import { InspectionDeleteDialog } from './InspectionDeleteDialog';
import { resultClassName } from '../inspectionConfig';
import type { InspectionWithLabels, CreateInspectionPayload } from '../../types/index';
import type { CreateInspectionItemPayload } from '../../types/inspection-item.types';
import { formatDate } from '@/lib/utils/format';

export function InspectionTable() {
  const currentUser = useAuthStore((s) => s.currentUser);
  const inspections = useInspectionsStore((s) => s.inspections);
  const inspectionResults = useInspectionsStore((s) => s.inspectionResults);
  const references = useInspectionsStore((s) => s.references);
  const isLoading = useInspectionsStore((s) => s.isLoading);
  const error = useInspectionsStore((s) => s.error);

  const fetchInspections = useInspectionsStore((s) => s.fetchInspections);
  const fetchInspectionResults = useInspectionsStore((s) => s.fetchInspectionResults);
  const fetchReferences = useInspectionsStore((s) => s.fetchReferences);
  const createInspection = useInspectionsStore((s) => s.createInspection);
  const updateInspection = useInspectionsStore((s) => s.updateInspection);
  const deleteInspection = useInspectionsStore((s) => s.deleteInspection);
  const generateInspectionReport = useInspectionsStore((s) => s.generateInspectionReport);
  const clearError = useInspectionsStore((s) => s.clearError);

  const canCreate = hasModulePermission(currentUser, 'inspection', 'create');
  const canEdit = hasModulePermission(currentUser, 'inspection', 'edit');
  const canDelete = hasModulePermission(currentUser, 'inspection', 'delete');

  const [search, setSearch] = React.useState('');
  const [showForm, setShowForm] = React.useState(false);
  const [editing, setEditing] = React.useState<InspectionWithLabels | null>(null);
  const [inspectionToDelete, setInspectionToDelete] = React.useState<InspectionWithLabels | null>(null);
  const [generatingId, setGeneratingId] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (inspections.length === 0) fetchInspections();
    if (inspectionResults.length === 0) fetchInspectionResults();
    if (!references) fetchReferences();
  }, [inspections.length, inspectionResults.length, references, fetchInspections, fetchInspectionResults, fetchReferences]);

  const filtered = inspections.filter((i) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      i.inspection_number.toLowerCase().includes(q) ||
      (i.mission_number?.toLowerCase().includes(q) ?? false) ||
      (i.installation_number?.toLowerCase().includes(q) ?? false) ||
      (i.performer_name?.toLowerCase().includes(q) ?? false)
    );
  });

  const openCreate = () => {
    setEditing(null);
    setShowForm(true);
  };

  const openEdit = (inspection: InspectionWithLabels) => {
    setEditing(inspection);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditing(null);
  };

  const handleSubmit = async (
    payload: CreateInspectionPayload,
    items: CreateInspectionItemPayload[],
    incidentIds: string[]
  ) => {
    if (editing) {
      await updateInspection(editing.id, payload, items, incidentIds);
    } else {
      await createInspection(payload, items, incidentIds);
    }
    closeForm();
  };

  const handleConfirmDelete = () => {
    if (!inspectionToDelete) return;
    deleteInspection(inspectionToDelete.id)
      .catch(() => undefined)
      .finally(() => setInspectionToDelete(null));
  };

  const handleGenerateReport = (inspection: InspectionWithLabels) => {
    setGeneratingId(inspection.id);
    generateInspectionReport(inspection.id)
      .catch(() => undefined)
      .finally(() => setGeneratingId(null));
  };

  return (
    <div className="space-y-4">
      {error && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-danger/20 bg-danger/10 px-4 py-3 text-sm text-danger">
          <span>{error.message}</span>
          <button
            onClick={clearError}
            className="rounded-lg p-1 transition-colors hover:bg-danger/10"
            title="Fermer"
          >
            <FiX className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="flex items-center justify-between gap-4">
        <div className="w-full max-w-sm">
          <Input
            leftIcon={FiSearch} className="h-9"
            placeholder="Rechercher une inspection..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        {canCreate && (
          <Button variant="primary" size="sm" onClick={openCreate} className="shrink-0">
            <FiPlus className="h-4 w-4" />
            Nouvelle inspection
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
          <FiTool className="h-10 w-10 text-muted-foreground/40 mb-3" />
          <p className="text-sm text-muted-foreground">Aucune inspection trouvée</p>
        </div>
      )}

      {!isLoading && filtered.length > 0 && (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>N° Inspection</TableHead>
              <TableHead>Mission</TableHead>
              <TableHead>Installation</TableHead>
              <TableHead>Résultat</TableHead>
              <TableHead>Conforme</TableHead>
              <TableHead>Inspecteur</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Éléments / Incidents</TableHead>
              <TableHead className="w-20">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((inspection) => (
              <TableRow key={inspection.id}>
                <TableCell className="font-mono text-xs font-medium">{inspection.inspection_number}</TableCell>
                <TableCell className="font-mono text-xs">{inspection.mission_number ?? '—'}</TableCell>
                <TableCell className="font-mono text-xs">{inspection.installation_number ?? '—'}</TableCell>
                <TableCell>
                  <span className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${resultClassName(inspection.result_code)}`}>
                    {inspection.result_name ?? '—'}
                  </span>
                </TableCell>
                <TableCell>
                  <span
                    className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                      inspection.compliant === true
                        ? 'bg-status-success-bg text-status-success-fg'
                        : inspection.compliant === false
                          ? 'bg-status-urgent-bg text-status-urgent-fg'
                          : 'bg-muted text-muted-foreground'
                    }`}
                  >
                    {inspection.compliant === true ? 'Oui' : inspection.compliant === false ? 'Non' : 'N/A'}
                  </span>
                </TableCell>
                <TableCell className="text-xs">{inspection.performer_name ?? '—'}</TableCell>
                <TableCell className="text-xs">
                  {inspection.inspection_date
                    ? `${formatDate(inspection.inspection_date)}${inspection.inspection_time ? ` · ${inspection.inspection_time}` : ''}`
                    : '—'}
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <FiCheckSquare className="h-3.5 w-3.5" />
                      {inspection.item_count}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <FiAlertTriangle className="h-3.5 w-3.5" />
                      {inspection.incident_count}
                    </span>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    <button
                      onClick={() => handleGenerateReport(inspection)}
                      disabled={generatingId === inspection.id}
                      className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50"
                      title="Générer le rapport PDF"
                    >
                      <FiFileText className="h-3.5 w-3.5" />
                    </button>
                    {canEdit && (
                      <button
                        onClick={() => openEdit(inspection)}
                        className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                        title="Modifier"
                      >
                        <FiEdit2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                    {canDelete && (
                      <button
                        onClick={() => setInspectionToDelete(inspection)}
                        className="p-1.5 rounded-lg hover:bg-status-urgent-bg text-muted-foreground hover:text-status-urgent-fg transition-colors"
                        title="Supprimer"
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

      {showForm && references && (
        <InspectionForm
          editing={editing}
          inspectionResults={inspectionResults}
          references={references}
          onSubmit={handleSubmit}
          onCancel={closeForm}
        />
      )}

      {inspectionToDelete && (
        <InspectionDeleteDialog
          inspection={inspectionToDelete}
          onConfirm={handleConfirmDelete}
          onCancel={() => setInspectionToDelete(null)}
        />
      )}
    </div>
  );
}