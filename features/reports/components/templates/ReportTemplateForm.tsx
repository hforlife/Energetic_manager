'use client';

import * as React from 'react';
import { FiAlertCircle } from 'react-icons/fi';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type {
  ReportTemplateWithLabels,
  CreateReportTemplatePayload,
} from '../../types/index';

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
    .map((block) => `<p>${escapeHtml(block).replace(/\n/g, '<br>')}</p>`)
    .join('');
}

interface ReportTemplateFormProps {
  editing: ReportTemplateWithLabels | null;
  onSubmit: (payload: CreateReportTemplatePayload) => Promise<void>;
  onCancel: () => void;
}

export function ReportTemplateForm({ editing, onSubmit, onCancel }: ReportTemplateFormProps) {
  const [form, setForm] = React.useState({
    name: editing?.name ?? '',
    content: editing?.content_html ? htmlToPlainText(editing.content_html) : '',
    active: editing?.active ?? true,
  });
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [submitError, setSubmitError] = React.useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      await onSubmit({
        name: form.name,
        content_html: form.content.trim() ? plainTextToHtml(form.content) : null,
        active: form.active,
      });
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
      <div className="glass-modal w-full max-w-2xl max-h-[92vh] overflow-y-auto space-y-5 p-5">
        <h3 className="text-lg font-semibold text-foreground">
          {editing ? `Modifier le modèle "${editing.name}"` : 'Nouveau modèle de rapport'}
        </h3>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">Nom du modèle</label>
            <Input
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="Ex : Rapport de mission terrain"
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">Contenu du modèle</label>
            <textarea
              className="input-base min-h-[160px] w-full"
              placeholder="Saisissez le contenu du modèle… Les sauts de ligne créent des paragraphes."
              value={form.content}
              onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
            />
            <p className="text-xs text-muted-foreground">
              Texte libre : les lignes vides séparent les paragraphes.
            </p>
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-sm text-foreground">
            <input
              type="checkbox"
              checked={form.active}
              onChange={(e) => setForm((f) => ({ ...f, active: e.target.checked }))}
              className="h-4 w-4 rounded accent-secondary"
            />
            Modèle actif
          </label>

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
              {editing ? 'Mettre à jour' : 'Enregistrer le modèle'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}