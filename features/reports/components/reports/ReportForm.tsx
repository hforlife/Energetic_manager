'use client';

import * as React from 'react';
import { FiAlertCircle } from 'react-icons/fi';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { MissionSelect } from '@/components/ui/mission-select';
import { useReportsStore } from '../../store/reports.store';
import type {
  ReportWithLabels,
  CreateReportPayload,
} from '../../types/index';
import type { ReportTemplateWithLabels } from '../../types/report-template.types';
import type { ReportReferences } from '../../repositories/report.repository';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function htmlToPlainText(html: string): string {
  return html
    .replace(/<\/p>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function plainTextToHtml(text: string): string {
  return text
    .split(/\n{2,}/)
    .map((block) =>
      `<p>${escapeHtml(block).replace(/\n/g, '<br>')}</p>`
    )
    .join('');
}

interface ReportFormProps {
  editing: ReportWithLabels | null;
  templates: ReportTemplateWithLabels[];
  references: ReportReferences | null;
  onSubmit: (payload: CreateReportPayload) => Promise<void>;
  onCancel: () => void;
}

export function ReportForm({
  editing,
  templates,
  references,
  onSubmit,
  onCancel,
}: ReportFormProps) {
  const [form, setForm] = React.useState({
    mission_id: editing?.mission_id ?? '',
    template_id: editing?.template_id ?? '',
    created_by: editing?.created_by ?? '',
    title: editing?.title ?? '',
    content: editing?.content_html ? htmlToPlainText(editing.content_html) : '',
    conclusion: editing?.conclusion ?? '',
  });
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [submitError, setSubmitError] = React.useState<string | null>(null);
  const [nextNumber, setNextNumber] = React.useState('');
  const isLoadingCode = useReportsStore((s) => s.isLoadingCode);
  const fetchNextReportNumber = useReportsStore((s) => s.fetchNextReportNumber);

  React.useEffect(() => {
    if (editing) return;
    let active = true;
    fetchNextReportNumber()
      .then((code) => {
        if (active) setNextNumber(code);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [editing, fetchNextReportNumber]);

  if (!references) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.mission_id) {
      setSubmitError('La mission liée est obligatoire.');
      return;
    }
    const payload: CreateReportPayload = {
      mission_id: form.mission_id,
      template_id: form.template_id || null,
      created_by: form.created_by || null,
      title: form.title,
      content_html: form.content.trim() ? plainTextToHtml(form.content) : null,
      conclusion: form.conclusion || null,
    };
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      await onSubmit(payload);
    } catch (error) {
      setSubmitError(
        error instanceof Error && error.message
          ? error.message
          : 'Une erreur est survenue'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="glass-modal w-full max-w-3xl max-h-[92vh] overflow-y-auto space-y-5 p-5">
        <h3 className="text-lg font-semibold text-foreground">
          {editing ? `Modifier le rapport ${editing.report_number}` : 'Nouveau rapport'}
        </h3>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Numéro de rapport</label>
              <div className="flex h-11 items-center rounded-xl bg-muted px-4 text-sm">
                <span className="font-mono text-foreground">
                  {editing
                    ? editing.report_number
                    : isLoadingCode
                      ? 'Génération...'
                      : nextNumber || 'Généré automatiquement'}
                </span>
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Mission liée</label>
              <MissionSelect
                value={form.mission_id}
                onValueChange={(v) => setForm((f) => ({ ...f, mission_id: v }))}
                options={references.missions}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Modèle de rapport</label>
              <select
                value={form.template_id}
                onChange={(e) => {
                  const value = e.target.value;
                  const template = templates.find((t) => t.id === value);
                  setForm((f) => ({
                    ...f,
                    template_id: value,
                    content:
                      template?.content_html
                        ? htmlToPlainText(template.content_html)
                        : f.content,
                  }));
                }}
                className="input-base"
              >
                <option value="">Aucun modèle</option>
                {templates.map((template) => (
                  <option key={template.id} value={template.id}>
                    {template.name}
                    {!template.active ? ' (désactivé)' : ''}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Rédacteur (créé par)</label>
              <select
                value={form.created_by}
                onChange={(e) => setForm((f) => ({ ...f, created_by: e.target.value }))}
                className="input-base"
              >
                <option value="">Sélectionner...</option>
                {references.users.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.first_name} {user.last_name} — {user.role}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">Titre du rapport</label>
            <Input
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              placeholder="Ex : Compte rendu de la mission de relevé"
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">Contenu du rapport</label>
            <textarea
              className="input-base min-h-[160px] w-full"
              placeholder="Saisissez le contenu du rapport… Les sauts de ligne créent des paragraphes."
              value={form.content}
              onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
            />
            <p className="text-xs text-muted-foreground">
              Texte libre : les lignes vides séparent les paragraphes.
            </p>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">Conclusion</label>
            <textarea
              className="input-base min-h-[72px] w-full"
              placeholder="Conclusion et recommandations"
              value={form.conclusion}
              onChange={(e) => setForm((f) => ({ ...f, conclusion: e.target.value }))}
            />
          </div>

          {submitError && (
            <div className="flex items-center gap-2 rounded-xl border border-danger/30 bg-status-urgent-bg px-4 py-3 text-sm text-status-urgent-fg">
              <FiAlertCircle className="h-4 w-4 shrink-0" />
              {submitError}
            </div>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={onCancel}>
              Annuler
            </Button>
            <Button type="submit" variant="primary" isLoading={isSubmitting}>
              {editing ? 'Mettre à jour' : 'Enregistrer le rapport'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}