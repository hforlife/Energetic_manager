import {
  buildReportPdf,
  type GeneratedPdf,
  type PdfIdentity,
  type PdfReportAgent,
  type PdfReportHistory,
  type PdfTone,
} from '@/lib/pdf';
import { formatDate, formatDateTime } from '@/lib/utils/format';
import { sanitizeFileName } from '@/lib/utils/file-name';
import {
  assignmentRoleLabel,
  priorityConfig,
} from '@/features/missions/components/missionConfig';
import type { AgentWithLabels } from '@/features/missions/types/mission-agent.types';
import type { HistoryWithLabels } from '@/features/missions/types/mission-history.types';
import type { MissionWithLabels } from '@/features/missions/types/mission.types';
import type { ReportStatus, ReportWithLabels } from '../types/report.types';
import { reportStatusLabel } from '../components/reportConfig';

export interface ReportPdfInput {
  report: ReportWithLabels;
  mission: MissionWithLabels;
  agents: AgentWithLabels[];
  histories: HistoryWithLabels[];
  identity: PdfIdentity;
}

function statusTone(status: ReportStatus): PdfTone {
  switch (status) {
    case 'VALIDE':
      return 'success';
    case 'SOUMIS':
      return 'primary';
    case 'REJETE':
      return 'urgent';
    default:
      return 'neutral';
  }
}

function mapAgents(agents: AgentWithLabels[]): PdfReportAgent[] {
  return agents.map((agent) => ({
    name: agent.user_name ?? agent.user_role ?? 'Agent',
    role: assignmentRoleLabel(agent.assignment_role),
    assignedAt: agent.assigned_at ? formatDateTime(agent.assigned_at) : undefined,
    completedAt: agent.completed_at ? formatDateTime(agent.completed_at) : undefined,
  }));
}

function mapHistories(histories: HistoryWithLabels[]): PdfReportHistory[] {
  return histories.map((history) => ({
    date: history.created_at ? formatDateTime(history.created_at) : undefined,
    from: history.old_status_label ?? history.old_status ?? '—',
    to: history.new_status_label ?? history.new_status ?? '—',
    comment: history.comment ?? undefined,
    user: history.user_name ?? 'Système',
  }));
}

/**
 * Construit le PDF d'un rapport depuis les données de l'API.
 *
 * Aucun fichier n'est téléversé : le document est composé dans le
 * navigateur puis proposé au téléchargement. Le rendu suit la charte
 * éditoriale EDM (couverture, synthèse, compte rendu, annexes,
 * signatures).
 */
export async function buildReportPdfFromReport(
  input: ReportPdfInput
): Promise<GeneratedPdf> {
  const { report, mission, agents, histories, identity } = input;
  const statusLabel = reportStatusLabel[report.status] ?? report.status;
  const tone = statusTone(report.status);
  const validatedAt = report.validated_at
    ? formatDate(report.validated_at)
    : undefined;
  const author = report.created_by_name ?? 'Non renseigné';
  const scheduledDate = mission.scheduled_date
    ? formatDate(mission.scheduled_date)
    : '—';
  const subscriber = [
    mission.subscriber_number,
    mission.subscriber_name,
  ]
    .filter(Boolean)
    .join(' — ');

  return buildReportPdf({
    identity,
    documentLabel: "Rapport d'intervention",
    title: report.title,
    reference: `N° ${report.report_number}`,
    statusLabel,
    statusTone: tone,
    mission: {
      number: mission.mission_number,
      type: mission.mission_type_name,
      status: mission.status_name ?? mission.status_code,
      priority: priorityConfig(mission.priority).label,
      scheduledDate,
      scheduledTime: mission.scheduled_time ?? '—',
      startedAt: mission.started_at ? formatDateTime(mission.started_at) : undefined,
      completedAt: mission.completed_at
        ? formatDateTime(mission.completed_at)
        : undefined,
      supervisor: mission.supervisor_name ?? '—',
      subscriberNumber: mission.subscriber_number ?? undefined,
      subscriberName: mission.subscriber_name ?? undefined,
      subscriberPhone: mission.subscriber_phone ?? undefined,
      address: mission.address_line ?? undefined,
      objective: mission.objective ?? undefined,
      description: mission.description ?? undefined,
    },
    agents: mapAgents(agents),
    histories: mapHistories(histories),
    contentHtml:
      report.content_html?.trim() ||
      mission.description ||
      mission.objective,
    conclusion: report.conclusion,
    author,
    validatedAt,
    generatedAt: new Date(),
    fileName: `rapport-${sanitizeFileName(report.report_number)}.pdf`,
    kpis: [
      {
        label: 'Agents mobilisés',
        value: String(agents.length),
        hint: agents.length > 1 ? 'intervenants' : 'intervenant',
        tone: 'primary',
      },
      {
        label: 'Changements',
        value: String(histories.length),
        hint: 'dans le suivi',
        tone: 'primary',
      },
      {
        label: 'Statut du rapport',
        value: statusLabel,
        hint: 'circuit de validation',
        tone,
      },
      {
        label: 'Validation',
        value: validatedAt ?? 'En attente',
        hint: validatedAt ? 'rapport validé' : 'action requise',
        tone: validatedAt ? 'success' : 'warning',
      },
    ],
    coverMetadata: [
      { label: 'Mission', value: mission.mission_number },
      { label: 'Type de mission', value: mission.mission_type_name ?? '—' },
      {
        label: 'Date planifiée',
        value: `${scheduledDate}${mission.scheduled_time ? ` · ${mission.scheduled_time}` : ''}`,
      },
      { label: 'Rédacteur', value: author },
      { label: 'Statut', value: statusLabel },
      { label: 'Référence rapport', value: report.report_number },
    ],
    missionInfo: [
      { label: 'Mission', value: mission.mission_number },
      { label: 'Type', value: mission.mission_type_name ?? '—' },
      { label: 'Priorité', value: priorityConfig(mission.priority).label },
      {
        label: 'Statut mission',
        value: mission.status_name ?? mission.status_code ?? '—',
      },
      { label: 'Date prévue', value: scheduledDate },
      { label: 'Heure prévue', value: mission.scheduled_time ?? '—' },
      { label: 'Superviseur', value: mission.supervisor_name ?? '—' },
      { label: 'Abonné', value: subscriber || '—' },
      { label: 'Téléphone', value: mission.subscriber_phone ?? '—' },
      { label: 'Adresse', value: mission.address_line ?? '—' },
      {
        label: 'Début',
        value: mission.started_at ? formatDateTime(mission.started_at) : '—',
      },
      {
        label: 'Fin',
        value: mission.completed_at ? formatDateTime(mission.completed_at) : '—',
      },
    ],
    signatories: [
      {
        role: 'Rédacteur',
        name: author,
        date: report.created_at ? formatDate(report.created_at) : undefined,
        note: 'Signature',
      },
      {
        role: 'Superviseur',
        name: mission.supervisor_name ?? 'À désigner',
        date: mission.completed_at ? formatDate(mission.completed_at) : undefined,
        note: 'Visa',
      },
      {
        role: 'Direction EDM',
        name: 'Direction',
        date: validatedAt,
        note: 'Approbation',
      },
    ],
  });
}
