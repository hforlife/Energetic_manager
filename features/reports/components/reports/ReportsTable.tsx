'use client';

import * as React from 'react';
import { FiPlus, FiSearch, FiFileText, FiEdit2, FiTrash2, FiAlertCircle, FiX } from 'react-icons/fi';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FeedbackToast, type FeedbackMessage } from '@/components/ui/feedback-toast';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { useReportsStore } from '../../store/reports.store';
import { useAuthStore, hasModulePermission } from '@/features/auth/store/auth.store';import { ReportForm } from './ReportForm';
import { ReportDeleteDialog } from './ReportDeleteDialog';
import { reportStatusClassName, reportStatusLabel, reportStatusOptionsFor } from '../reportConfig';
import type { ReportWithLabels, ReportStatus, CreateReportPayload } from '../../types/index';
import { formatDate } from '@/lib/utils/format';

export function ReportsTable() {
  const currentUser = useAuthStore((s) => s.currentUser);
  const reports = useReportsStore((s) => s.reports);
  const reportTemplates = useReportsStore((s) => s.reportTemplates);
  const references = useReportsStore((s) => s.references);
  const isLoading = useReportsStore((s) => s.isLoading);
  const error = useReportsStore((s) => s.error);
  const clearError = useReportsStore((s) => s.clearError);

  const fetchReports = useReportsStore((s) => s.fetchReports);
  const fetchReportTemplates = useReportsStore((s) => s.fetchReportTemplates);
  const fetchReferences = useReportsStore((s) => s.fetchReferences);
  const createReport = useReportsStore((s) => s.createReport);
  const updateReport = useReportsStore((s) => s.updateReport);
  const deleteReport = useReportsStore((s) => s.deleteReport);
  const updateReportStatus = useReportsStore((s) => s.updateReportStatus);
  const generateReport = useReportsStore((s) => s.generateReport);

  const canCreate = hasModulePermission(currentUser, 'reports', 'create');
  const canEdit = hasModulePermission(currentUser, 'reports', 'edit');
  const canDelete = hasModulePermission(currentUser, 'reports', 'delete');

  const [search, setSearch] = React.useState('');
  const [showForm, setShowForm] = React.useState(false);
  const [editing, setEditing] = React.useState<ReportWithLabels | null>(null);
  const [reportToDelete, setReportToDelete] = React.useState<ReportWithLabels | null>(null);
  const [generatingId, setGeneratingId] = React.useState<string | null>(null);
  const [feedback, setFeedback] = React.useState<FeedbackMessage | null>(null);

  React.useEffect(() => {
    if (reports.length === 0) fetchReports();
    if (reportTemplates.length === 0) fetchReportTemplates();
    if (!references) fetchReferences();
  }, [reports.length, reportTemplates.length, references, fetchReports, fetchReportTemplates, fetchReferences]);

  React.useEffect(() => {
    if (!feedback) return;
    const timeout = window.setTimeout(
      () => setFeedback(null),
      feedback.type === 'success' ? 6000 : 9000
    );
    return () => window.clearTimeout(timeout);
  }, [feedback]);

  const filtered = reports.filter((r) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      r.report_number.toLowerCase().includes(q) ||
      (r.mission_number?.toLowerCase().includes(q) ?? false) ||
      (r.template_name?.toLowerCase().includes(q) ?? false) ||
      r.title.toLowerCase().includes(q)
    );
  });

  const openCreate = () => {
    setEditing(null);
    setShowForm(true);
  };

  const openEdit = (report: ReportWithLabels) => {
    setEditing(report);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditing(null);
  };

  const handleSubmit = async (payload: CreateReportPayload) => {
    if (editing) {
      await updateReport(editing.id, payload);
    } else {
      await createReport(payload);
    }
    closeForm();
  };

  const handleStatusChange = async (report: ReportWithLabels, value: string) => {
    try {
      await updateReportStatus(report.id, value as ReportStatus);
    } catch {
      // L'erreur est exposée via le store.
    }
  };

  const handleConfirmDelete = async () => {
    if (!reportToDelete) return;
    try {
      await deleteReport(reportToDelete.id);
    } catch {
      // L'erreur est exposée via le store.
    } finally {
      setReportToDelete(null);
    }
  };

  const handleGenerateReport = (report: ReportWithLabels) => {
    setGeneratingId(report.id);
    generateReport(report.id)
      .then(() =>
        setFeedback({
          type: 'success',
          message: 'Le rapport PDF a été généré et téléchargé.',
        })
      )
      .catch((error) =>
        setFeedback({
          type: 'error',
          message:
            error instanceof Error && error.message
              ? error.message
              : 'Impossible de générer le rapport PDF.',
        })
      )
      .finally(() => setGeneratingId(null));
  };

  return (
    <div className="space-y-4">
      {feedback && (
        <FeedbackToast
          feedback={feedback}
          onClose={() => setFeedback(null)}
        />
      )}

      <div className="flex items-center justify-between gap-4">
        <div className="w-full max-w-sm">
          <Input
            leftIcon={FiSearch} className="h-9"
            placeholder="Rechercher un rapport..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        {canCreate && (
          <Button variant="primary" size="sm" onClick={openCreate} className="shrink-0">
            <FiPlus className="h-4 w-4" />
            Nouveau rapport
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
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="glass-card h-14 animate-pulse bg-muted/50" />
          ))}
        </div>
      )}

      {!isLoading && filtered.length === 0 && (
        <div className="glass-card flex flex-col items-center justify-center py-10 text-center">
          <FiFileText className="h-10 w-10 text-muted-foreground/40 mb-3" />
          <p className="text-sm text-muted-foreground">Aucun rapport trouvé</p>
        </div>
      )}

      {!isLoading && filtered.length > 0 && (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>N° Rapport</TableHead>
              <TableHead>Mission</TableHead>
              <TableHead>Modèle</TableHead>
              <TableHead>Titre</TableHead>
              <TableHead>Statut</TableHead>
              <TableHead>Créé par</TableHead>
              <TableHead>Validé le</TableHead>
              <TableHead className="w-20">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((report) => (
              <TableRow key={report.id}>
                <TableCell className="font-mono text-xs font-medium">{report.report_number}</TableCell>
                <TableCell className="font-mono text-xs">{report.mission_number ?? '—'}</TableCell>
                <TableCell className="text-xs">{report.template_name ?? '—'}</TableCell>
                <TableCell className="max-w-[220px] truncate text-xs" title={report.title}>
                  {report.title}
                </TableCell>
                <TableCell>
                  <select
                    value={report.status}
                    onChange={(e) => handleStatusChange(report, e.target.value)}
                    disabled={!canEdit}
                    className={`inline-block rounded-full px-2 py-1 text-[10px] font-bold uppercase tracking-wider ${reportStatusClassName(report.status)} disabled:opacity-50`}
                  >
                    {reportStatusOptionsFor(report.status).map((status) => (
                      <option key={status} value={status} className="bg-card text-foreground">
                        {reportStatusLabel[status]}
                      </option>
                    ))}
                  </select>
                </TableCell>
                <TableCell className="text-xs">{report.created_by_name ?? '—'}</TableCell>
                <TableCell className="text-xs">
                  {report.validated_at ? formatDate(report.validated_at) : '—'}
                </TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    <button
                      onClick={() => handleGenerateReport(report)}
                      disabled={generatingId === report.id}
                      className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50"
                      title="Générer le rapport PDF"
                    >
                      <FiFileText className="h-3.5 w-3.5" />
                    </button>
                    {canEdit && (
                      <button
                        onClick={() => openEdit(report)}
                        className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                        title="Modifier"
                      >
                        <FiEdit2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                    {canDelete && (
                      <button
                        onClick={() => setReportToDelete(report)}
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
        <ReportForm
          editing={editing}
          templates={reportTemplates}
          references={references}
          onSubmit={handleSubmit}
          onCancel={closeForm}
        />
      )}

      {reportToDelete && (
        <ReportDeleteDialog
          report={reportToDelete}
          onConfirm={handleConfirmDelete}
          onCancel={() => setReportToDelete(null)}
        />
      )}
    </div>
  );
}