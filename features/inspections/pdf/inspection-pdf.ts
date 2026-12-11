import type { jsPDF } from 'jspdf';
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
  tableStyles,
  type GeneratedPdf,
  type PdfIdentity,
  type PdfInfoEntry,
  type PdfKpi,
  type PdfTone,
} from '@/lib/pdf';
import { formatDate, formatDateTime } from '@/lib/utils/format';
import { sanitizeFileName } from '@/lib/utils/file-name';
import type { InspectionItem } from '../types/inspection-item.types';
import type { InspectionWithLabels } from '../types/inspection.types';

export interface BuildInspectionPdfInput {
  inspection: InspectionWithLabels;
  items: InspectionItem[];
  identity: PdfIdentity;
}

function statusTone(inspection: InspectionWithLabels): PdfTone {
  const result = (inspection.result_name ?? inspection.result_code ?? '').toUpperCase();
  if (result.includes('NON')) {
    return 'urgent';
  }
  if (result.includes('CONFORME')) {
    return 'success';
  }
  return 'primary';
}

function inspectionMetadata(inspection: InspectionWithLabels): PdfInfoEntry[] {
  return [
    { label: 'Reference', value: `Inspection ${inspection.inspection_number}` },
    { label: 'Mission', value: inspection.mission_number ?? '—' },
    { label: 'Installation', value: inspection.installation_number ?? '—' },
    { label: 'Compteur', value: inspection.meter_number ?? '—' },
    { label: 'Performer', value: inspection.performer_name ?? '—' },
    { label: 'Date', value: formatDateTime(inspection.inspection_date) },
    { label: 'Resultat', value: inspection.result_name ?? inspection.result_code ?? '—' },
  ];
}

function inspectionContext(inspection: InspectionWithLabels): PdfInfoEntry[] {
  return [
    { label: 'Numero', value: inspection.inspection_number },
    { label: 'Mission', value: inspection.mission_number ?? '—' },
    { label: 'Installation', value: inspection.installation_number ?? '—' },
    { label: 'Compteur', value: inspection.meter_number ?? '—' },
    { label: 'Performer', value: inspection.performer_name ?? '—' },
    { label: 'Date', value: formatDateTime(inspection.inspection_date) },
    { label: 'Resultat', value: inspection.result_name ?? inspection.result_code ?? '—' },
  ];
}

function inspectionKpis(inspection: InspectionWithLabels): PdfKpi[] {
  return [
    { label: 'Inspection', value: inspection.inspection_number, hint: inspection.mission_number },
    { label: 'Mission', value: inspection.mission_number ?? '—' },
    { label: 'Performer', value: inspection.performer_name ?? '—' },
    { label: 'Date', value: formatDateTime(inspection.inspection_date) },
  ];
}

/**
 * Compose la fiche PDF d'une inspection : couverture editee EDM, synthese
 * (KPIs, contexte, constat, interventions), le tout dans le navigateur.
 */
export async function buildInspectionPdf(
  input: BuildInspectionPdfInput
): Promise<GeneratedPdf> {
  const { jsPDF, autoTable } = await loadPdfToolkit();
  const logo = await loadPdfLogo();
  const doc = new jsPDF({
    unit: 'mm',
    format: 'a4',
    orientation: 'portrait',
  });

  const { inspection } = input;
  const generatedAt = new Date();
  const status = inspection.result_name ?? inspection.result_code ?? 'Non renseigne';
  const tone = statusTone(inspection);

  drawCoverPage(doc, {
    identity: input.identity,
    logo,
    documentLabel: "Fiche d'inspection",
    title: inspection.inspection_number,
    reference: `Inspection ${inspection.inspection_number}`,
    statusLabel: status,
    statusTone: tone,
    summary: inspection.general_condition?.trim() || inspection.description?.trim() || 'Inspection realisee.',
    metadata: inspectionMetadata(inspection),
    generatedAt,
  });

  doc.addPage();
  let y = drawPageTitle(doc, {
    title: "Synthèse de l'inspection",
    subtitle: `Référence ${inspection.inspection_number}`,
    startY: PDF_LAYOUT.contentTop,
  });

  y = drawKpiRow(doc, inspectionKpis(inspection), y);
  y = drawInfoPanel(doc, "Contexte de l'inspection", inspectionContext(inspection), y);

  if (inspection.general_condition?.trim()) {
    drawSectionTitle(doc, 'Constat', y);
    drawParagraph(doc, inspection.general_condition, y);
  }

  if (inspection.description?.trim()) {
    drawSectionTitle(doc, 'Description', y);
    drawParagraph(doc, inspection.description, y);
  }

  if (inspection.observations?.trim()) {
    drawSectionTitle(doc, 'Observations', y);
    drawParagraph(doc, inspection.observations, y);
  }

  if (input.items.length > 0) {
    drawSectionTitle(doc, `Interventions (${input.items.length})`, y);
    autoTable(doc, {
      ...tableStyles(),
      startY: y,
      head: [['Code', 'Intervention', 'Resultat', 'Observation']],
      body: input.items.map((item) => [
        item.code ?? '-',
        item.label,
        item.result ?? '-',
        item.observation ?? '-',
      ]),
      columnStyles: {
        0: { cellWidth: 'auto' },
        1: { cellWidth: 'auto' },
        2: { cellWidth: 34 },
        3: { cellWidth: 'auto' },
      },
    });
  }

  drawDocumentChrome(doc, {
    identity: input.identity,
    logo,
    documentLabel: "Fiche d'inspection",
    reference: `Inspection ${inspection.inspection_number}`,
    generatedAt,
  });

  const fileName = `FICHE-INSPECTION-${sanitizeFileName(inspection.inspection_number)}.pdf`;

  return {
    blob: doc.output('blob'),
    fileName,
  };
}
