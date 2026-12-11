'use client';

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
} from '../components/missionConfig';
import type { AgentWithLabels } from '../types/mission-agent.types';
import type { HistoryWithLabels } from '../types/mission-history.types';
import type { MissionWithLabels } from '../types/mission.types';

/**
 * Rapport PDF d'une mission, généré entièrement dans le navigateur.
 *
 * Aucun fichier n'est téléversé : le document est composé à la demande
 * puis téléchargé directement par l'utilisateur.
 */

export interface MissionReportInput {
  mission: MissionWithLabels;
  agents: AgentWithLabels[];
  histories: HistoryWithLabels[];
  identity: PdfIdentity;
}

export type { GeneratedPdf };

function missionStatusTone(code?: string | null): PdfTone {
  switch (code) {
    case 'TERMINEE':
      return 'success';
    case 'ANNULEE':
      return 'neutral';
    case 'EN_COURS':
      return 'primary';
    case 'PLANIFIEE':
    case 'ASSIGNEE':
      return 'primary';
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

function buildConclusion(mission: MissionWithLabels): string {
  if (mission.completed_at) {
    return "La mission a été menée à son terme. Les informations consignées dans ce rapport retracent les opérations réalisées, les agents mobilisés et les changements de statut enregistrés.";
  }

  if (mission.status_code === 'ANNULEE') {
    return "La mission a été annulée. Ce document conserve la traçabilité des affectations et des décisions prises avant l'arrêt de l'intervention.";
  }

  return "La mission est en cours. Ce document constitue un point d'avancement à la date de génération ; il devra être complété à la clôture de l'intervention.";
}

export async function buildMissionReportPdf(
  input: MissionReportInput
): Promise<GeneratedPdf> {
  const { mission, agents, histories, identity } = input;
  const statusLabel =
    mission.status_name ?? mission.status_code ?? 'Non renseigné';
  const scheduledDate = mission.scheduled_date
    ? formatDate(mission.scheduled_date)
    : '—';
  const completedAt = mission.completed_at
    ? formatDate(mission.completed_at)
    : undefined;
  const supervisor = mission.supervisor_name ?? 'Non renseigné';
  const leadAgent = agents[0]?.user_name ?? 'Chef d’équipe';

  return buildReportPdf({
    identity,
    documentLabel: 'Rapport de mission',
    title:
      mission.objective?.trim() ||
      `Mission ${mission.mission_number}`,
    reference: `N° ${mission.mission_number}`,
    statusLabel,
    statusTone: missionStatusTone(mission.status_code),
    mission: {
      number: mission.mission_number,
      type: mission.mission_type_name,
      status: statusLabel,
      priority: priorityConfig(mission.priority).label,
      scheduledDate,
      scheduledTime: mission.scheduled_time ?? '—',
      startedAt: mission.started_at ? formatDateTime(mission.started_at) : undefined,
      completedAt: mission.completed_at
        ? formatDateTime(mission.completed_at)
        : undefined,
      supervisor,
      subscriberNumber: mission.subscriber_number ?? undefined,
      subscriberName: mission.subscriber_name ?? undefined,
      subscriberPhone: mission.subscriber_phone ?? undefined,
      address: mission.address_line ?? undefined,
      objective: mission.objective ?? undefined,
      description: mission.description ?? undefined,
    },
    agents: mapAgents(agents),
    histories: mapHistories(histories),
    contentHtml: mission.description || mission.objective,
    conclusion: buildConclusion(mission),
    author: supervisor,
    validatedAt: completedAt,
    generatedAt: new Date(),
    fileName: `rapport-mission-${sanitizeFileName(mission.mission_number)}.pdf`,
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
        label: 'Statut mission',
        value: statusLabel,
        hint: 'avancement',
        tone: missionStatusTone(mission.status_code),
      },
      {
        label: 'Clôture',
        value: completedAt ?? 'En cours',
        hint: completedAt ? 'mission terminée' : 'à finaliser',
        tone: completedAt ? 'success' : 'warning',
      },
    ],
    coverMetadata: [
      { label: 'Mission', value: mission.mission_number },
      { label: 'Type de mission', value: mission.mission_type_name ?? '—' },
      {
        label: 'Date planifiée',
        value: `${scheduledDate}${mission.scheduled_time ? ` · ${mission.scheduled_time}` : ''}`,
      },
      { label: 'Superviseur', value: supervisor },
      { label: 'Statut', value: statusLabel },
      {
        label: 'Abonné',
        value:
          [mission.subscriber_number, mission.subscriber_name]
            .filter(Boolean)
            .join(' — ') || '—',
      },
    ],
    missionInfo: [
      { label: 'Mission', value: mission.mission_number },
      { label: 'Type', value: mission.mission_type_name ?? '—' },
      { label: 'Priorité', value: priorityConfig(mission.priority).label },
      { label: 'Statut', value: statusLabel },
      { label: 'Date prévue', value: scheduledDate },
      { label: 'Heure prévue', value: mission.scheduled_time ?? '—' },
      { label: 'Superviseur', value: supervisor },
      {
        label: 'Abonné',
        value:
          [mission.subscriber_number, mission.subscriber_name]
            .filter(Boolean)
            .join(' — ') || '—',
      },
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
        role: 'Superviseur',
        name: supervisor,
        date: mission.started_at ? formatDate(mission.started_at) : undefined,
        note: 'Visa',
      },
      {
        role: 'Chef d’équipe',
        name: leadAgent,
        date: mission.completed_at ? formatDate(mission.completed_at) : undefined,
        note: 'Signature',
      },
      {
        role: 'Direction EDM',
        name: 'Direction',
        date: completedAt,
        note: 'Approbation',
      },
    ],
  });
}
