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
  type GeneratedPdf,
  type PdfIdentity,
  type PdfInfoEntry,
  type PdfKpi,
  type PdfTone,
} from '@/lib/pdf';
import { formatDate } from '@/lib/utils/format';
import { sanitizeFileName } from '@/lib/utils/file-name';
import type { MeterWithType } from '../types/meter.types';

export interface BuildMeterPdfInput {
  meter: MeterWithType;
  identity: PdfIdentity;
}

function statusTone(meter: MeterWithType): PdfTone {
  const status = (meter.status ?? '').toUpperCase();
  if (status === 'HORS_SERVICE' || status === 'RETIRE') {
    return 'neutral';
  }
  if (status === 'EN_REPARATION') {
    return 'warning';
  }
  return 'primary';
}

function meterMetadata(meter: MeterWithType): PdfInfoEntry[] {
  return [
    { label: 'Reference', value: `Compteur ${meter.meter_number}` },
    { label: 'Statut', value: meter.status ?? '—' },
    { label: 'Type', value: meter.meter_type_name ?? '—' },
    { label: 'Puissance', value: meter.power != null ? `${meter.power} kW` : '—' },
    { label: 'Calibre', value: meter.caliber ?? '—' },
    { label: 'Abonne', value: meter.subscribed_current != null ? String(meter.subscribed_current) : '—' },
    { label: 'Installe le', value: formatDate(meter.installed_at) },
  ];
}

function meterContext(meter: MeterWithType): PdfInfoEntry[] {
  return [
    { label: 'Numero', value: meter.meter_number },
    { label: 'Statut', value: meter.status ?? '—' },
    { label: 'Type', value: meter.meter_type_name ?? '—' },
    { label: 'Puissance', value: meter.power != null ? `${meter.power} kW` : '—' },
    { label: 'Installe le', value: formatDate(meter.installed_at) },
  ];
}

function meterKpis(meter: MeterWithType): PdfKpi[] {
  return [
    { label: 'Compteur', value: meter.meter_number, hint: meter.meter_type_name },
    { label: 'Statut', value: meter.status ?? '—', tone: statusTone(meter) },
    { label: 'Puissance', value: meter.power != null ? `${meter.power} kW` : '—' },
    { label: 'Installe le', value: formatDate(meter.installed_at) },
  ];
}

/**
 * Compose le rapport PDF d'un compteur : couverture editee EDM, synthese
 * (KPIs, contexte), le tout dans le navigateur.
 */
export async function buildMeterPdf(
  input: BuildMeterPdfInput
): Promise<GeneratedPdf> {
  const { jsPDF } = await loadPdfToolkit();
  const logo = await loadPdfLogo();
  const doc = new jsPDF({
    unit: 'mm',
    format: 'a4',
    orientation: 'portrait',
  });

  const { meter } = input;
  const generatedAt = new Date();

  drawCoverPage(doc, {
    identity: input.identity,
    logo,
    documentLabel: "Rapport de compteur",
    title: meter.meter_number,
    reference: `Compteur ${meter.meter_number}`,
    statusLabel: meter.status ?? '—',
    statusTone: statusTone(meter),
    summary: meter.power != null ? `Puissance souscrite : ${meter.power} kW.` : 'Compteur declare.',
    metadata: meterMetadata(meter),
    generatedAt,
  });

  doc.addPage();
  let y = drawPageTitle(doc, {
    title: 'Synthèse du compteur',
    subtitle: `Référence ${meter.meter_number}`,
    startY: PDF_LAYOUT.contentTop,
  });

  y = drawKpiRow(doc, meterKpis(meter), y);
  y = drawInfoPanel(doc, 'Contexte du compteur', meterContext(meter), y);

  if (meter.power != null) {
    drawSectionTitle(doc, 'Puissance souscrite', y);
    drawParagraph(doc, `Puissance souscrite : ${meter.power} kW.`, y);
  }

  drawDocumentChrome(doc, {
    identity: input.identity,
    logo,
    documentLabel: "Rapport de compteur",
    reference: `Compteur ${meter.meter_number}`,
    generatedAt,
  });

  const fileName = `RAPPORT-COMPTEUR-${sanitizeFileName(meter.meter_number)}.pdf`;

  return {
    blob: doc.output('blob'),
    fileName,
  };
}
