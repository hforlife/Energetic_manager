import {
  drawCoverPage,
  drawDocumentChrome,
  drawHistoriesTable,
  drawInfoPanel,
  drawKpiRow,
  drawPageTitle,
  drawParagraph,
  drawSectionTitle,
  loadPdfLogo,
  loadPdfToolkit,
  PDF_LAYOUT,
  type GeneratedPdf,
  type PdfIdentity,
  type PdfInfoEntry,
  type PdfKpi,
  type PdfReportHistory,
  type PdfTone,
} from '@/lib/pdf';
import { formatDate, formatDateTime } from '@/lib/utils/format';
import { sanitizeFileName } from '@/lib/utils/file-name';
import type { IncidentHistoryWithLabels } from '../types/incident-history.types';
import type { IncidentWithLabels } from '../types/incident.types';

export interface BuildIncidentPdfInput {
  incident: IncidentWithLabels;
  histories: IncidentHistoryWithLabels[];
  identity: PdfIdentity;
}

const INCIDENT_PRIORITIES: Record<string, string> = {
  BASSE: 'Basse',
  NORMALE: 'Normale',
  HAUTE: 'Haute',
  URGENTE: 'Urgente',
};

function priorityLabel(incident: IncidentWithLabels): string {
  const key = (incident.priority ?? '').toUpperCase();
  return INCIDENT_PRIORITIES[key] ?? '—';
}

function statusLabel(incident: IncidentWithLabels): string {
  return incident.status_name ?? incident.status_code ?? 'Non renseigne';
}

function statusTone(incident: IncidentWithLabels): PdfTone {
  if (incident.resolved_at) {
    return 'success';
  }

  const priority = (incident.priority ?? 'NORMALE').toUpperCase();
  if (priority === 'URGENTE') {
    return 'urgent';
  }
  if (priority === 'HAUTE') {
    return 'warning';
  }
  return 'primary';
}

function priorityTone(incident: IncidentWithLabels): PdfTone {
  const priority = (incident.priority ?? 'NORMALE').toUpperCase();
  if (priority === 'URGENTE') {
    return 'urgent';
  }
  if (priority === 'HAUTE') {
    return 'warning';
  }
  return 'primary';
}

function incidentMetadata(incident: IncidentWithLabels): PdfInfoEntry[] {
  return [
    { label: 'Reference', value: `Incident ${incident.incident_number}` },
    { label: 'Statut', value: statusLabel(incident) },
    { label: 'Priorite', value: priorityLabel(incident) },
    { label: 'Type', value: incident.type_name ?? '—' },
    { label: 'Signalement', value: formatDateTime(incident.reported_at) },
    { label: 'Resolution', value: formatDate(incident.resolved_at) },
  ];
}

function incidentContext(incident: IncidentWithLabels): PdfInfoEntry[] {
  return [
    { label: 'Numero', value: incident.incident_number },
    { label: 'Type', value: incident.type_name ?? '—' },
    { label: 'Statut', value: statusLabel(incident) },
    { label: 'Priorite', value: priorityLabel(incident) },
    { label: 'Abonne', value: incident.subscriber_number ?? '—' },
    { label: 'Demandeur', value: incident.reporter_name ?? '—' },
    { label: 'Agent', value: incident.handled_by_name ?? '—' },
    { label: 'Signale le', value: formatDateTime(incident.reported_at) },
    { label: 'Resolu le', value: formatDate(incident.resolved_at) },
  ];
}

function incidentKpis(incident: IncidentWithLabels): PdfKpi[] {
  return [
    {
      label: 'Incident',
      value: incident.incident_number,
      hint: incident.type_name,
    },
    { label: 'Statut', value: statusLabel(incident), tone: statusTone(incident) },
    { label: 'Priorite', value: priorityLabel(incident), tone: priorityTone(incident) },
    {
      label: 'Signalement',
      value: formatDateTime(incident.reported_at),
      hint: incident.reporter_name,
    },
  ];
}

function toPdfHistories(
  histories: IncidentHistoryWithLabels[]
): PdfReportHistory[] {
  return histories.map((history) => ({
    date: history.created_at ? formatDateTime(history.created_at) : undefined,
    from: history.old_status_label ?? history.old_status ?? '—',
    to: history.new_status_label ?? history.new_status ?? '—',
    comment: history.comment ?? undefined,
    user: history.user_name ?? 'Système',
  }));
}

/**
 * Compose la fiche PDF d'un incident : couverture editee EDM, synthese
 * (KPIs, contexte, description, historique), le tout dans le navigateur.
 */
export async function buildIncidentPdf(
  input: BuildIncidentPdfInput
): Promise<GeneratedPdf> {
  const { jsPDF, autoTable } = await loadPdfToolkit();
  const logo = await loadPdfLogo();
  const doc = new jsPDF({
    unit: 'mm',
    format: 'a4',
    orientation: 'portrait',
  });

  const { incident } = input;
  const generatedAt = new Date();
  const status = statusLabel(incident);
  const tone = statusTone(incident);

  drawCoverPage(doc, {
    identity: input.identity,
    logo,
    documentLabel: "Fiche d'incident",
    title: incident.incident_number,
    reference: `Incident ${incident.incident_number}`,
    statusLabel: status,
    statusTone: tone,
    summary: incident.description?.trim() || 'Incident declare.',
    metadata: incidentMetadata(incident),
    generatedAt,
  });

  doc.addPage();
  let y = drawPageTitle(doc, {
    title: "Synthèse de l'incident",
    subtitle: `Référence ${incident.incident_number}`,
    startY: PDF_LAYOUT.contentTop,
  });

  y = drawKpiRow(doc, incidentKpis(incident), y);
  y = drawInfoPanel(doc, "Contexte de l'incident", incidentContext(incident), y);

  if (incident.description?.trim()) {
    y = drawSectionTitle(doc, 'Description', y);
    y = drawParagraph(doc, incident.description, y);
  }

  const histories = input.histories.filter(
    (history) => history.incident_id === incident.id
  );

  if (histories.length > 0) {
    drawSectionTitle(doc, `Historique des statuts (${histories.length})`, y);
    drawHistoriesTable(doc, autoTable, toPdfHistories(histories), y);
  }

  drawDocumentChrome(doc, {
    identity: input.identity,
    logo,
    documentLabel: "Fiche d'incident",
    reference: `Incident ${incident.incident_number}`,
    generatedAt,
  });

  const fileName = `FICHE-INCIDENT-${sanitizeFileName(incident.incident_number)}.pdf`;

  return {
    blob: doc.output('blob'),
    fileName,
  };
}
