'use client';

import * as React from 'react';
import { FiPlus, FiSearch, FiAlertCircle, FiEdit2, FiTrash2, FiX, FiFileText } from 'react-icons/fi';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { useComplaintsStore } from '../../store/complaints.store';
import { useAuthStore, hasModulePermission } from '@/features/auth/store/auth.store';import { ComplaintForm } from './ComplaintForm';
import { ComplaintDeleteDialog } from './ComplaintDeleteDialog';
import { statusClassName, priorityConfig, channelLabel } from '../complaintConfig';
import type { ComplaintWithLabels, CreateComplaintPayload } from '../../types/index';
import { formatDate } from '@/lib/utils/format';

export function ComplaintTable() {
  const currentUser = useAuthStore((s) => s.currentUser);
  const complaints = useComplaintsStore((s) => s.complaints);
  const categories = useComplaintsStore((s) => s.complaintCategories);
  const statuses = useComplaintsStore((s) => s.complaintStatuses);
  const staff = useComplaintsStore((s) => s.staff);
  const isLoading = useComplaintsStore((s) => s.isLoading);
  const error = useComplaintsStore((s) => s.error);

  const fetchComplaints = useComplaintsStore((s) => s.fetchComplaints);
  const fetchComplaintCategories = useComplaintsStore((s) => s.fetchComplaintCategories);
  const fetchComplaintStatuses = useComplaintsStore((s) => s.fetchComplaintStatuses);
  const fetchStaff = useComplaintsStore((s) => s.fetchStaff);
  const createComplaint = useComplaintsStore((s) => s.createComplaint);
  const updateComplaint = useComplaintsStore((s) => s.updateComplaint);
  const deleteComplaint = useComplaintsStore((s) => s.deleteComplaint);
  const updateComplaintStatus = useComplaintsStore((s) => s.updateComplaintStatus);
  const generateComplaintReport = useComplaintsStore((s) => s.generateComplaintReport);
  const clearError = useComplaintsStore((s) => s.clearError);

  const canCreate = hasModulePermission(currentUser, 'complaints', 'create');
  const canEdit = hasModulePermission(currentUser, 'complaints', 'edit');
  const canDelete = hasModulePermission(currentUser, 'complaints', 'delete');

  const [search, setSearch] = React.useState('');
  const [showForm, setShowForm] = React.useState(false);
  const [editing, setEditing] = React.useState<ComplaintWithLabels | null>(null);
  const [complaintToDelete, setComplaintToDelete] = React.useState<ComplaintWithLabels | null>(null);
  const [generatingId, setGeneratingId] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (complaints.length === 0) fetchComplaints();
    if (categories.length === 0) fetchComplaintCategories();
    if (statuses.length === 0) fetchComplaintStatuses();
    if (staff.length === 0) fetchStaff();
  }, [
    complaints.length,
    categories.length,
    statuses.length,
    staff.length,
    fetchComplaints,
    fetchComplaintCategories,
    fetchComplaintStatuses,
    fetchStaff,
  ]);

  const filtered = complaints.filter((c) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      c.complaint_number.toLowerCase().includes(q) ||
      (c.category_name?.toLowerCase().includes(q) ?? false) ||
      (c.subscriber_number?.toLowerCase().includes(q) ?? false) ||
      (c.handled_by_name?.toLowerCase().includes(q) ?? false) ||
      (c.subcategory?.toLowerCase().includes(q) ?? false)
    );
  });

  const openCreate = () => {
    setEditing(null);
    setShowForm(true);
  };

  const openEdit = (complaint: ComplaintWithLabels) => {
    setEditing(complaint);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditing(null);
  };

  const handleSubmit = async (payload: CreateComplaintPayload) => {
    if (editing) {
      await updateComplaint(editing.id, payload);
    } else {
      await createComplaint(payload);
    }
    closeForm();
  };

  const handleConfirmDelete = () => {
    if (!complaintToDelete) return;
    deleteComplaint(complaintToDelete.id)
      .catch(() => undefined)
      .finally(() => setComplaintToDelete(null));
  };

  const handleStatusChange = async (complaint: ComplaintWithLabels, statusId: string) => {
    if (statusId === complaint.status_id) return;
    try {
      await updateComplaintStatus(complaint.id, statusId);
    } catch {
      /* l'erreur est affichée par le bandeau du store */
    }
  };

  const handleGenerateReport = (complaint: ComplaintWithLabels) => {
    setGeneratingId(complaint.id);
    generateComplaintReport(complaint.id)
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
            placeholder="Rechercher une réclamation..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        {canCreate && (
          <Button variant="primary" size="sm" onClick={openCreate} className="shrink-0">
            <FiPlus className="h-4 w-4" />
            Nouvelle réclamation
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
          <FiAlertCircle className="h-10 w-10 text-muted-foreground/40 mb-3" />
          <p className="text-sm text-muted-foreground">Aucune réclamation trouvée</p>
        </div>
      )}

      {!isLoading && filtered.length > 0 && (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>N° Réclamation</TableHead>
              <TableHead>Catégorie</TableHead>
              <TableHead>Statut</TableHead>
              <TableHead>Priorité</TableHead>
              <TableHead>Canal</TableHead>
              <TableHead>Abonné</TableHead>
              <TableHead>Traitée par</TableHead>
              <TableHead>Soumise</TableHead>
              <TableHead className="w-24">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((complaint) => {
              const priority = priorityConfig(complaint.priority);
              const status = statuses.find((s) => s.id === complaint.status_id) ?? null;
              return (
                <TableRow key={complaint.id}>
                  <TableCell className="font-mono text-xs font-medium">{complaint.complaint_number}</TableCell>
                  <TableCell className="text-xs">{complaint.category_name ?? '—'}</TableCell>
                  <TableCell>
                    <select
                      value={complaint.status_id}
                      onChange={(e) => handleStatusChange(complaint, e.target.value)}
                      disabled={!canEdit}
                      className={`inline-block rounded-full px-2 py-1 text-[10px] font-bold uppercase tracking-wider ${statusClassName(status?.code)} disabled:opacity-50`}
                    >
                      {statuses.map((status) => (
                        <option key={status.id} value={status.id} className="bg-card text-foreground">
                          {status.name}
                        </option>
                      ))}
                    </select>
                  </TableCell>
                  <TableCell>
                    <span className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${priority.className}`}>
                      {priority.label}
                    </span>
                  </TableCell>
                  <TableCell className="text-xs">{channelLabel(complaint.channel)}</TableCell>
                  <TableCell className="font-mono text-xs">{complaint.subscriber_number ?? '—'}</TableCell>
                  <TableCell className="text-xs">{complaint.handled_by_name ?? '—'}</TableCell>
                  <TableCell className="text-xs">
                    {complaint.submitted_at
                      ? formatDate(complaint.submitted_at)
                      : '—'}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <button
                        onClick={() => handleGenerateReport(complaint)}
                        disabled={generatingId === complaint.id}
                        className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50"
                        title="Générer le rapport PDF"
                      >
                        <FiFileText className="h-3.5 w-3.5" />
                      </button>
                      {canEdit && (
                        <button
                          onClick={() => openEdit(complaint)}
                          className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                          title="Modifier"
                        >
                          <FiEdit2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                      {canDelete && (
                        <button
                          onClick={() => setComplaintToDelete(complaint)}
                          className="p-1.5 rounded-lg hover:bg-status-urgent-bg text-muted-foreground hover:text-status-urgent-fg transition-colors"
                          title="Supprimer"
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
        <ComplaintForm
          editing={editing}
          categories={categories}
          statuses={statuses}
          staff={staff}
          onSubmit={handleSubmit}
          onCancel={closeForm}
        />
      )}

      {complaintToDelete && (
        <ComplaintDeleteDialog
          complaint={complaintToDelete}
          onConfirm={handleConfirmDelete}
          onCancel={() => setComplaintToDelete(null)}
        />
      )}
    </div>
  );
}