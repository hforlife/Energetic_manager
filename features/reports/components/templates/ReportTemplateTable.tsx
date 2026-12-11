'use client';

import * as React from 'react';
import { FiPlus, FiSearch, FiFilePlus, FiEdit2, FiTrash2, FiAlertCircle, FiX } from 'react-icons/fi';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { useReportsStore } from '../../store/reports.store';
import { useAuthStore, hasModulePermission } from '@/features/auth/store/auth.store';import { ReportTemplateForm } from './ReportTemplateForm';
import { ReportTemplateDeleteDialog } from './ReportTemplateDeleteDialog';
import type { ReportTemplateWithLabels, CreateReportTemplatePayload } from '../../types/index';
import { formatDate } from '@/lib/utils/format';

export function ReportTemplateTable() {
  const currentUser = useAuthStore((s) => s.currentUser);
  const reportTemplates = useReportsStore((s) => s.reportTemplates);
  const isLoading = useReportsStore((s) => s.isLoading);
  const error = useReportsStore((s) => s.error);
  const clearError = useReportsStore((s) => s.clearError);

  const fetchReportTemplates = useReportsStore((s) => s.fetchReportTemplates);
  const createReportTemplate = useReportsStore((s) => s.createReportTemplate);
  const updateReportTemplate = useReportsStore((s) => s.updateReportTemplate);
  const deleteReportTemplate = useReportsStore((s) => s.deleteReportTemplate);

  const canCreate = hasModulePermission(currentUser, 'reports', 'create');
  const canEdit = hasModulePermission(currentUser, 'reports', 'edit');
  const canDelete = hasModulePermission(currentUser, 'reports', 'delete');

  const [search, setSearch] = React.useState('');
  const [showForm, setShowForm] = React.useState(false);
  const [editing, setEditing] = React.useState<ReportTemplateWithLabels | null>(null);
  const [templateToDelete, setTemplateToDelete] = React.useState<ReportTemplateWithLabels | null>(null);

  React.useEffect(() => {
    if (reportTemplates.length === 0) fetchReportTemplates();
  }, [reportTemplates.length, fetchReportTemplates]);

  const filtered = reportTemplates.filter((t) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return t.name.toLowerCase().includes(q);
  });

  const openCreate = () => {
    setEditing(null);
    setShowForm(true);
  };

  const openEdit = (template: ReportTemplateWithLabels) => {
    setEditing(template);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditing(null);
  };

  const handleSubmit = async (payload: CreateReportTemplatePayload) => {
    if (editing) {
      await updateReportTemplate(editing.id, payload);
    } else {
      await createReportTemplate(payload);
    }
    closeForm();
  };

  const handleConfirmDelete = async () => {
    if (!templateToDelete) return;
    try {
      await deleteReportTemplate(templateToDelete.id);
    } catch {
      // L'erreur est exposée via le store.
    } finally {
      setTemplateToDelete(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div className="w-full max-w-sm">
          <Input
            leftIcon={FiSearch} className="h-9"
            placeholder="Rechercher un modèle..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        {canCreate && (
          <Button variant="primary" size="sm" onClick={openCreate} className="shrink-0">
            <FiPlus className="h-4 w-4" />
            Nouveau modèle
          </Button>
        )}
      </div>

      {error && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-danger/30 bg-status-urgent-bg px-4 py-3 text-sm text-status-urgent-fg">
          <span className="flex items-center gap-2">
            <FiAlertCircle className="h-4 w-4 shrink-0" />
            {error}
          </span>
          <button
            type="button"
            onClick={clearError}
            className="shrink-0 rounded-lg p-1 transition-colors hover:bg-white/10"
            title="Fermer"
          >
            <FiX className="h-4 w-4" />
          </button>
        </div>
      )}

      {isLoading && (
        <div className="space-y-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="glass-card h-14 animate-pulse bg-muted/50" />
          ))}
        </div>
      )}

      {!isLoading && filtered.length === 0 && (
        <div className="glass-card flex flex-col items-center justify-center py-10 text-center">
          <FiFilePlus className="h-10 w-10 text-muted-foreground/40 mb-3" />
          <p className="text-sm text-muted-foreground">Aucun modèle de rapport trouvé</p>
        </div>
      )}

      {!isLoading && filtered.length > 0 && (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nom</TableHead>
              <TableHead>Actif</TableHead>
              <TableHead>Contenu</TableHead>
              <TableHead>Créé par</TableHead>
              <TableHead>Créé le</TableHead>
              <TableHead className="w-20">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((template) => (
              <TableRow key={template.id}>
                <TableCell className="text-sm font-medium">{template.name}</TableCell>
                <TableCell>
                  <span
                    className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                      template.active
                        ? 'bg-status-success-bg text-status-success-fg'
                        : 'bg-muted text-muted-foreground'
                    }`}
                  >
                    {template.active ? 'Actif' : 'Inactif'}
                  </span>
                </TableCell>
                <TableCell className="max-w-[280px] truncate text-xs" title={template.content_html ?? ''}>
                  {template.content_html
                    ? template.content_html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
                    : '—'}
                </TableCell>
                <TableCell className="text-xs">{template.created_by_name ?? '—'}</TableCell>
                <TableCell className="text-xs">
                  {template.created_at ? formatDate(template.created_at) : '—'}
                </TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    {canEdit && (
                      <button
                        onClick={() => openEdit(template)}
                        className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                        title="Modifier"
                      >
                        <FiEdit2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                    {canDelete && (
                      <button
                        onClick={() => setTemplateToDelete(template)}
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

      {showForm && (
        <ReportTemplateForm
          editing={editing}
          onSubmit={handleSubmit}
          onCancel={closeForm}
        />
      )}

      {templateToDelete && (
        <ReportTemplateDeleteDialog
          template={templateToDelete}
          onConfirm={handleConfirmDelete}
          onCancel={() => setTemplateToDelete(null)}
        />
      )}
    </div>
  );
}