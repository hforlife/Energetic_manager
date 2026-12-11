import type { jsPDF } from 'jspdf';
import {
  drawParagraph,
  ensureSpace,
  lastTableY,
  tableStyles,
  type PdfIdentity,
  type PdfInfoEntry,
} from './builder';
import { loadPdfToolkit, type PdfToolkit } from './client';
import { loadPdfLogo } from './branding';
import {
  drawCallout,
  drawCoverPage,
  drawDocumentChrome,
  drawInfoPanel,
  drawKpiRow,
  drawPageTitle,
  drawSectionTitle,
  drawSignatureBlock,
  type PdfKpi,
  type PdfSignatory,
  type PdfTone,
} from './components';
import { drawHtmlContent } from './rich-text';
import { PDF_COLORS, PDF_CONTENT_WIDTH, PDF_LAYOUT } from './theme';

export interface PdfReportAgent {
  name: string;
  role: string;
  assignedAt?: string;
  completedAt?: string;
}

export interface PdfReportHistory {
  date?: string;
  from: string;
  to: string;
  comment?: string;
  user?: string;
}

export interface PdfReportMission {
  number: string;
  type?: string;
  status?: string;
  priority?: string;
  scheduledDate?: string;
  scheduledTime?: string;
  startedAt?: string;
  completedAt?: string;
  supervisor?: string;
  subscriberNumber?: string;
  subscriberName?: string;
  subscriberPhone?: string;
  address?: string;
  objective?: string;
  description?: string;
}

export interface PdfReportModel {
  identity: PdfIdentity;
  documentLabel: string;
  title: string;
  reference: string;
  statusLabel: string;
  statusTone: PdfTone;
  mission: PdfReportMission;
  agents: PdfReportAgent[];
  histories: PdfReportHistory[];
  contentHtml?: string | null;
  conclusion?: string | null;
  author?: string | null;
  validatedAt?: string | null;
  generatedAt: Date;
  fileName: string;
  kpis: PdfKpi[];
  coverMetadata: PdfInfoEntry[];
  coverSummary?: string;
  missionInfo: PdfInfoEntry[];
  signatories: PdfSignatory[];
}

export interface GeneratedPdf {
  blob: Blob;
  fileName: string;
}

export function drawTextSection(
  doc: jsPDF,
  title: string,
  text: string | null | undefined,
  startY: number,
  fallback = 'Non renseigné.'
): number {
  let y = ensureSpace(doc, startY, 18);
  y = drawSectionTitle(doc, title, y);

  const value = (text ?? '').trim() || fallback;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  const lines = doc.splitTextToSize(value, PDF_LAYOUT.pageWidth - PDF_LAYOUT.margin * 2) as string[];
  y = ensureSpace(doc, y, lines.length * 4.6 + 2);

  return drawParagraph(doc, value, y);
}

function drawAgentsTable(
  doc: jsPDF,
  autoTable: PdfToolkit['autoTable'],
  agents: PdfReportAgent[],
  startY: number
): number {
  let y = ensureSpace(doc, startY, 24);
  y = drawSectionTitle(doc, `Agents affectés (${agents.length})`, y);

  if (agents.length === 0) {
    return drawParagraph(doc, 'Aucun agent affecté à cette mission.', y);
  }

  autoTable(doc, {
    ...tableStyles(),
    startY: y,
    head: [['Agent', 'Rôle', 'Affecté le', 'Terminé le']],
    body: agents.map((agent) => [
      agent.name,
      agent.role,
      agent.assignedAt || '-',
      agent.completedAt || '-',
    ]),
    columnStyles: {
      0: { cellWidth: 'auto' },
      1: { cellWidth: 34 },
      2: { cellWidth: 34 },
      3: { cellWidth: 34 },
    },
  });

  return lastTableY(doc, y) + 8;
}

export function drawHistoriesTable(
  doc: jsPDF,
  autoTable: PdfToolkit['autoTable'],
  histories: PdfReportHistory[],
  startY: number
): number {
  let y = ensureSpace(doc, startY, 24);
  y = drawSectionTitle(doc, `Historique des statuts (${histories.length})`, y);

  if (histories.length === 0) {
    return drawParagraph(doc, 'Aucun changement de statut enregistré.', y);
  }

  autoTable(doc, {
    ...tableStyles(),
    startY: y,
    head: [['Date', 'Ancien statut', 'Nouveau statut', 'Commentaire', 'Par']],
    body: histories.map((history) => [
      history.date || '-',
      history.from,
      history.to,
      history.comment || '-',
      history.user || 'Système',
    ]),
    columnStyles: {
      0: { cellWidth: 31 },
      1: { cellWidth: 25 },
      2: { cellWidth: 25 },
      3: { cellWidth: 'auto' },
      4: { cellWidth: 30 },
    },
  });

  return lastTableY(doc, y) + 8;
}

/**
 * Compose un rapport PDF professionnel complet à partir d'un modèle
 * déjà formaté par le module métier.
 *
 * La première page est une couverture éditoriale EDM. Les pages suivantes
 * partagent un en-tête, un pied de page et une grille de composition
 * commune : synthèse, informations clés, contenu, annexes et signatures.
 */
export async function buildReportPdf(
  model: PdfReportModel
): Promise<GeneratedPdf> {
  const { jsPDF, autoTable } = await loadPdfToolkit();
  const logo = await loadPdfLogo();

  const doc = new jsPDF({
    unit: 'mm',
    format: 'a4',
    orientation: 'portrait',
  });

  drawCoverPage(doc, {
    identity: model.identity,
    logo,
    documentLabel: model.documentLabel,
    title: model.title,
    reference: model.reference,
    statusLabel: model.statusLabel,
    statusTone: model.statusTone,
    metadata: model.coverMetadata,
    summary: model.coverSummary,
    generatedAt: model.generatedAt,
  });

  doc.addPage();
  let y = drawPageTitle(doc, {
    title: "Synthèse de l'intervention",
    subtitle: `${model.reference}  ·  Mission ${model.mission.number}`,
    startY: PDF_LAYOUT.contentTop,
  });

  y = drawKpiRow(doc, model.kpis, y);
  y = drawInfoPanel(doc, 'Informations clés', model.missionInfo, y);

  if (model.mission.objective?.trim()) {
    y = ensureSpace(doc, y, 24);
    y = drawSectionTitle(doc, "Objet de la mission", y);
    y = drawCallout(doc, {
      title: 'Objectif',
      text: model.mission.objective,
      tone: 'primary',
      startY: y,
    });
  }

  y = drawTextSection(doc, 'Description de la mission', model.mission.description, y);

  y = ensureSpace(doc, y, 24);
  y = drawSectionTitle(doc, 'Compte rendu', y);
  y = drawHtmlContent(doc, autoTable, model.contentHtml, y);

  if (model.conclusion?.trim()) {
    y = ensureSpace(doc, y, 22);
    y = drawSectionTitle(doc, 'Conclusion et recommandations', y);
    y = drawCallout(doc, {
      title: 'Synthèse',
      text: model.conclusion,
      tone: 'success',
      startY: y,
    });
  }

  y = drawAgentsTable(doc, autoTable, model.agents, y);
  y = drawHistoriesTable(doc, autoTable, model.histories, y);

  y = ensureSpace(doc, y, 38);
  y = drawSectionTitle(doc, 'Traçabilité du document', y);
  y = drawInfoPanel(
    doc,
    'Références',
    [
      { label: 'Rapport', value: model.reference },
      { label: 'Mission', value: model.mission.number },
      { label: 'Statut', value: model.statusLabel },
      { label: 'Rédacteur', value: model.author || 'Non renseigné' },
      {
        label: 'Validation',
        value: model.validatedAt ? `Validé le ${model.validatedAt}` : 'En attente',
      },
      {
        label: 'Généré le',
        value: model.generatedAt.toLocaleString('fr-FR', {
          dateStyle: 'short',
          timeStyle: 'short',
        }),
      },
    ],
    y
  );

  y = ensureSpace(doc, y, 48);
  y = drawSectionTitle(doc, 'Validation et signatures', y);
  y = drawSignatureBlock(doc, model.signatories, y);

  setNote(doc, y);
  drawDocumentChrome(doc, {
    identity: model.identity,
    logo,
    documentLabel: model.documentLabel,
    reference: model.reference,
    generatedAt: model.generatedAt,
  });

  return {
    blob: doc.output('blob'),
    fileName: model.fileName,
  };
}

function setNote(doc: jsPDF, y: number): void {
  const text =
    'Document généré automatiquement par la plateforme PGI-EDM. Les signatures manuscrites restent nécessaires pour valeur contractuelle.';

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(
    PDF_COLORS.muted[0],
    PDF_COLORS.muted[1],
    PDF_COLORS.muted[2]
  );
  const lines = doc.splitTextToSize(text, PDF_CONTENT_WIDTH) as string[];
  const safeY = ensureSpace(doc, y, lines.length * 3.6 + 2);
  doc.text(lines, PDF_LAYOUT.margin, safeY, { lineHeightFactor: 1.2 });
}
