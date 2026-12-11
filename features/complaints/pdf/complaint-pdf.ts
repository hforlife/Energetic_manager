import {
  drawCoverPage,
  drawDocumentChrome,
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
  type PdfTone,
} from '@/lib/pdf';
import { formatDate, formatDateTime } from '@/lib/utils/format';
import { sanitizeFileName } from '@/lib/utils/file-name';
import type { ComplaintWithLabels } from '../types/complaint.types';

export interface BuildComplaintPdfInput {
  complaint: ComplaintWithLabels;
  identity: PdfIdentity;
}

const COMPLAINT_PRIORITIES: Record<string, string> = {
  CRITIQUE: 'Critique',
  HAUTE: 'Haute',
  MOYENNE: 'Moyenne',
  BASSE: 'Basse',
};

function priorityLabel(complaint: ComplaintWithLabels): string {
  const key = (complaint.priority ?? '').toUpperCase();
  return COMPLAINT_PRIORITIES[key] ?? '—';
}

function statusLabel(complaint: ComplaintWithLabels): string {
  return complaint.status_name ?? complaint.category_name ?? 'Non renseigne';
}

function statusTone(complaint: ComplaintWithLabels): PdfTone {
  if (complaint.resolved_at) {
    return 'success';
  }
  const priority = (complaint.priority ?? 'MOYENNE').toUpperCase();
  if (priority === 'CRITIQUE') {
    return 'urgent';
  }
  if (priority === 'HAUTE') {
    return 'warning';
  }
  return 'primary';
}

function priorityTone(complaint: ComplaintWithLabels): PdfTone {
  const priority = (complaint.priority ?? 'MOYENNE').toUpperCase();
  if (priority === 'CRITIQUE') {
    return 'urgent';
  }
  if (priority === 'HAUTE') {
    return 'warning';
  }
  return 'primary';
}

function complaintMetadata(complaint: ComplaintWithLabels): PdfInfoEntry[] {
  return [
    { label: 'Reference', value: `Reclamation ${complaint.complaint_number}` },
    { label: 'Statut', value: statusLabel(complaint) },
    { label: 'Categorie', value: complaint.category_name ?? '—' },
    { label: 'Priorite', value: priorityLabel(complaint) },
    { label: 'Canal', value: complaint.channel ?? '—' },
    { label: 'Depot', value: formatDateTime(complaint.submitted_at) },
  ];
}

function complaintContext(complaint: ComplaintWithLabels): PdfInfoEntry[] {
  return [
    { label: 'Numero', value: complaint.complaint_number },
    { label: 'Categorie', value: complaint.category_name ?? '—' },
    { label: 'Statut', value: statusLabel(complaint) },
    { label: 'Priorite', value: priorityLabel(complaint) },
    { label: 'Abonne', value: complaint.subscriber_number ?? '—' },
    { label: 'Agent', value: complaint.handled_by_name ?? '—' },
    { label: 'Depot', value: formatDateTime(complaint.submitted_at) },
    { label: 'Resolution', value: formatDate(complaint.resolved_at) },
  ];
}

function complaintKpis(complaint: ComplaintWithLabels): PdfKpi[] {
  return [
    { label: 'Reclamation', value: complaint.complaint_number, hint: complaint.category_name },
    { label: 'Statut', value: statusLabel(complaint), tone: statusTone(complaint) },
    { label: 'Priorite', value: priorityLabel(complaint), tone: priorityTone(complaint) },
    { label: 'Depot', value: formatDateTime(complaint.submitted_at) },
  ];
}

/**
 * Compose la fiche PDF d'une reclamation : couverture editee EDM, synthese
 * (KPIs, contexte, description), le tout dans le navigateur.
 */
export async function buildComplaintPdf(
  input: BuildComplaintPdfInput
): Promise<GeneratedPdf> {
  const { jsPDF } = await loadPdfToolkit();
  const logo = await loadPdfLogo();
  const doc = new jsPDF({
    unit: 'mm',
    format: 'a4',
    orientation: 'portrait',
  });

  const { complaint } = input;
  const generatedAt = new Date();
  const status = statusLabel(complaint);
  const tone = statusTone(complaint);

  drawCoverPage(doc, {
    identity: input.identity,
    logo,
    documentLabel: "Fiche de reclamation",
    title: complaint.complaint_number,
    reference: `Reclamation ${complaint.complaint_number}`,
    statusLabel: status,
    statusTone: tone,
    summary: complaint.description?.trim() || 'Reclamation declaree.',
    metadata: complaintMetadata(complaint),
    generatedAt,
  });

  doc.addPage();
  let y = drawPageTitle(doc, {
    title: "Synthèse de la réclamation",
    subtitle: `Référence ${complaint.complaint_number}`,
    startY: PDF_LAYOUT.contentTop,
  });

  y = drawKpiRow(doc, complaintKpis(complaint), y);
  y = drawInfoPanel(doc, 'Contexte de la réclamation', complaintContext(complaint), y);

  if (complaint.description?.trim()) {
    drawSectionTitle(doc, 'Description', y);
    drawParagraph(doc, complaint.description, y);
  }

  drawDocumentChrome(doc, {
    identity: input.identity,
    logo,
    documentLabel: "Fiche de reclamation",
    reference: `Reclamation ${complaint.complaint_number}`,
    generatedAt,
  });

  const fileName = `FICHE-REECLAMATION-${sanitizeFileName(complaint.complaint_number)}.pdf`;

  return {
    blob: doc.output('blob'),
    fileName,
  };
}
