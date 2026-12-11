import type { jsPDF } from 'jspdf';
import {
  drawSectionHeading,
  setDrawColor,
  setFillColor,
  setTextColor,
  type PdfIdentity,
  type PdfInfoEntry,
} from './builder';
import { drawBrandMark } from './branding';
import {
  PDF_COLORS,
  PDF_CONTENT_WIDTH,
  PDF_LAYOUT,
  type PdfColor,
} from './theme';

/** Nuances sémantiques utilisées par les badges et les encarts. */
export type PdfTone = 'primary' | 'success' | 'warning' | 'urgent' | 'neutral';

const TONE_COLORS: Record<PdfTone, { foreground: PdfColor; soft: PdfColor }> = {
  primary: { foreground: PDF_COLORS.primary, soft: PDF_COLORS.primarySoft },
  success: { foreground: PDF_COLORS.success, soft: PDF_COLORS.successSoft },
  warning: { foreground: PDF_COLORS.warning, soft: PDF_COLORS.warningSoft },
  urgent: { foreground: PDF_COLORS.urgent, soft: PDF_COLORS.urgentSoft },
  neutral: { foreground: PDF_COLORS.muted, soft: PDF_COLORS.surface },
};

export function toneColors(tone: PdfTone): {
  foreground: PdfColor;
  soft: PdfColor;
} {
  return TONE_COLORS[tone];
}

function splitText(
  doc: jsPDF,
  value: string,
  width: number
): string[] {
  const normalized = value.trim() || '-';
  return doc.splitTextToSize(normalized, width) as string[];
}

function fitFontSize(
  doc: jsPDF,
  value: string,
  maxWidth: number,
  startSize: number,
  minSize: number
): number {
  let size = startSize;
  doc.setFontSize(size);
  while (size > minSize && doc.getTextWidth(value) > maxWidth) {
    size -= 0.5;
    doc.setFontSize(size);
  }
  return size;
}

/* -------------------------------------------------------------------------- */
/* Couverture                                                                  */
/* -------------------------------------------------------------------------- */

export interface PdfCoverOptions {
  identity: PdfIdentity;
  logo: string | null;
  documentLabel: string;
  title: string;
  reference: string;
  statusLabel: string;
  statusTone: PdfTone;
  metadata: PdfInfoEntry[];
  summary?: string;
  generatedAt: Date;
}

export function drawCoverPage(
  doc: jsPDF,
  options: PdfCoverOptions
): void {
  const { pageWidth, pageHeight, margin } = PDF_LAYOUT;

  // Fond supérieur bleu nuit, filet bleu EDM puis zone blanche.
  setFillColor(doc, PDF_COLORS.navyDeep);
  doc.rect(0, 0, pageWidth, 176, 'F');

  setFillColor(doc, PDF_COLORS.navy);
  doc.rect(0, 0, pageWidth, 170, 'F');

  setFillColor(doc, PDF_COLORS.navySoft);
  doc.circle(pageWidth - 22, 42, 55, 'F');
  doc.circle(pageWidth - 10, 12, 24, 'F');

  setFillColor(doc, PDF_COLORS.primary);
  doc.rect(0, 170, pageWidth, 6, 'F');

  // Identité de l'organisation.
  drawBrandMark(doc, options.logo, margin, 16, 46, 19.5, 'dark');

  setTextColor(doc, PDF_COLORS.white);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text(options.identity.appName, margin + 53, 24);

  setTextColor(doc, PDF_COLORS.border);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.text(options.identity.organizationName, margin + 53, 29.5);

  // Libellé du document.
  setTextColor(doc, PDF_COLORS.primarySoft);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setCharSpace(1.3);
  doc.text(options.documentLabel.toUpperCase(), margin, 55);
  doc.setCharSpace(0);

  // Titre principal, ajusté pour rester sur trois lignes maximum.
  let titleSize = 27;
  let titleLines = splitText(doc, options.title, PDF_CONTENT_WIDTH);
  while (titleLines.length > 3 && titleSize > 18) {
    titleSize -= 2;
    doc.setFontSize(titleSize);
    titleLines = splitText(doc, options.title, PDF_CONTENT_WIDTH);
  }

  setTextColor(doc, PDF_COLORS.white);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(titleSize);
  doc.text(titleLines, margin, 66, { lineHeightFactor: 1.08 });

  const titleBottom = 66 + titleLines.length * (titleSize * 0.42);
  setFillColor(doc, PDF_COLORS.success);
  doc.rect(margin, titleBottom + 3, 18, 1.4, 'F');

  setTextColor(doc, PDF_COLORS.border);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text(options.reference, margin, titleBottom + 12);

  drawStatusBadge(
    doc,
    options.statusLabel,
    options.statusTone,
    margin,
    titleBottom + 17
  );

  // Accroche de contexte : évite une couverture trop vide et donne
  // immédiatement l'objet du document au lecteur.
  if (options.summary?.trim()) {
    const summary = options.summary.trim();
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.3);
    const lines = splitText(doc, summary, 145).slice(0, 3);
    const boxY = Math.max(112, titleBottom + 28);
    const boxHeight = 11 + lines.length * 4.5;

    setFillColor(doc, PDF_COLORS.navySoft);
    doc.roundedRect(margin, boxY, 150, boxHeight, 2.2, 2.2, 'F');

    setFillColor(doc, PDF_COLORS.success);
    doc.rect(margin, boxY, 1.6, boxHeight, 'F');

    setTextColor(doc, PDF_COLORS.primarySoft);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.6);
    doc.text('OBJET / CONTEXTE', margin + 6, boxY + 5.4);

    setTextColor(doc, PDF_COLORS.white);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.3);
    doc.text(lines, margin + 6, boxY + 10.5, { lineHeightFactor: 1.25 });
  }

  // Zone blanche de synthèse.
  setFillColor(doc, PDF_COLORS.white);
  doc.rect(0, 176, pageWidth, pageHeight - 176, 'F');

  setTextColor(doc, PDF_COLORS.navy);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text("Repères du document", margin, 194);

  const entries = options.metadata.slice(0, 6);
  const columnWidth = (PDF_CONTENT_WIDTH - 10) / 2;
  const rowHeight = 17;

  entries.forEach((entry, index) => {
    const column = index % 2;
    const row = Math.floor(index / 2);
    const x = margin + column * (columnWidth + 10);
    const y = 202 + row * rowHeight;

    setTextColor(doc, PDF_COLORS.muted);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.8);
    doc.text(entry.label.toUpperCase(), x, y);

    setTextColor(doc, PDF_COLORS.text);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.2);
    const lines = splitText(doc, entry.value, columnWidth);
    doc.text(lines.slice(0, 2), x, y + 5.2, { lineHeightFactor: 1.2 });
  });

  // Pied de couverture.
  setDrawColor(doc, PDF_COLORS.border);
  doc.setLineWidth(0.2);
  doc.line(margin, 272, pageWidth - margin, 272);

  setTextColor(doc, PDF_COLORS.muted);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.2);
  doc.text(
    "Document confidentiel - usage interne EDM",
    margin,
    279
  );
  doc.text(
    `Généré le ${options.generatedAt.toLocaleString('fr-FR', {
      dateStyle: 'short',
      timeStyle: 'short',
    })}`,
    pageWidth - margin,
    279,
    { align: 'right' }
  );
}

/* -------------------------------------------------------------------------- */
/* En-tête et pied de page intérieurs                                          */
/* -------------------------------------------------------------------------- */

export interface PdfHeaderOptions {
  identity: PdfIdentity;
  logo: string | null;
  documentLabel: string;
  reference: string;
}

export function drawPageHeader(
  doc: jsPDF,
  options: PdfHeaderOptions
): void {
  const { pageWidth, margin, headerHeight } = PDF_LAYOUT;

  drawBrandMark(doc, options.logo, margin, 6.5, 26, 11, 'light');

  setTextColor(doc, PDF_COLORS.navy);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.8);
  doc.text(options.identity.appName, margin + 30, 11.5);

  setTextColor(doc, PDF_COLORS.muted);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.8);
  doc.text(options.identity.organizationName, margin + 30, 16);

  setTextColor(doc, PDF_COLORS.primary);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.8);
  doc.text(options.documentLabel.toUpperCase(), pageWidth - margin, 11.5, {
    align: 'right',
  });

  setTextColor(doc, PDF_COLORS.muted);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.2);
  doc.text(options.reference, pageWidth - margin, 16, { align: 'right' });

  setDrawColor(doc, PDF_COLORS.primary);
  doc.setLineWidth(0.45);
  doc.line(margin, headerHeight - 1.5, pageWidth - margin, headerHeight - 1.5);
}

export interface PdfFooterOptions {
  identity: PdfIdentity;
  generatedAt: Date;
}

export interface PdfDocumentChromeOptions {
  identity: PdfIdentity;
  logo: string | null;
  documentLabel: string;
  reference: string;
  generatedAt: Date;
}

export function drawPageFooter(
  doc: jsPDF,
  options: PdfFooterOptions
): void {
  const { pageWidth, pageHeight, margin, footerHeight } = PDF_LAYOUT;
  const lineY = pageHeight - footerHeight;

  setDrawColor(doc, PDF_COLORS.border);
  doc.setLineWidth(0.2);
  doc.line(margin, lineY, pageWidth - margin, lineY);

  setTextColor(doc, PDF_COLORS.muted);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.text(
    `Généré le ${options.generatedAt.toLocaleString('fr-FR', {
      dateStyle: 'short',
      timeStyle: 'short',
    })}`,
    margin,
    lineY + 5
  );

  doc.text(options.identity.organizationName, pageWidth / 2, lineY + 5, {
    align: 'center',
  });

  doc.text(
    `Page ${doc.getCurrentPageInfo().pageNumber} / ${doc.getNumberOfPages()}`,
    pageWidth - margin,
    lineY + 5,
    { align: 'right' }
  );
}

/**
 * Châine les en-têtes / pieds de page sur toutes les pages suivantes
 * d'un document (page 1 exclue : elle porte la couverture).
 */
export function drawDocumentChrome(
  doc: jsPDF,
  options: PdfDocumentChromeOptions
): void {
  const pageCount = doc.getNumberOfPages();

  for (let page = 2; page <= pageCount; page += 1) {
    doc.setPage(page);
    drawPageHeader(doc, {
      identity: options.identity,
      logo: options.logo,
      documentLabel: options.documentLabel,
      reference: options.reference,
    });
    drawPageFooter(doc, {
      identity: options.identity,
      generatedAt: options.generatedAt,
    });
  }
}

/* -------------------------------------------------------------------------- */
/* Titres, badges et encarts                                                   */
/* -------------------------------------------------------------------------- */

export function drawPageTitle(
  doc: jsPDF,
  options: {
    title: string;
    subtitle?: string;
    startY: number;
  }
): number {
  const { margin, pageWidth } = PDF_LAYOUT;

  setTextColor(doc, PDF_COLORS.navy);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text(options.title, margin, options.startY);

  if (options.subtitle) {
    setTextColor(doc, PDF_COLORS.muted);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.text(options.subtitle, margin, options.startY + 7);
  }

  setDrawColor(doc, PDF_COLORS.primary);
  doc.setLineWidth(0.55);
  doc.line(
    margin,
    options.startY + 12,
    pageWidth - margin,
    options.startY + 12
  );

  return options.startY + 19;
}

export function drawStatusBadge(
  doc: jsPDF,
  label: string,
  tone: PdfTone,
  x: number,
  y: number
): number {
  const colors = toneColors(tone);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.2);
  const width = doc.getTextWidth(label.toUpperCase()) + 8;

  setFillColor(doc, colors.soft);
  doc.roundedRect(x, y, width, 6.5, 1.8, 1.8, 'F');

  setTextColor(doc, colors.foreground);
  doc.text(label.toUpperCase(), x + width / 2, y + 4.4, { align: 'center' });

  return width;
}

export interface PdfKpi {
  label: string;
  value: string;
  hint?: string;
  tone?: PdfTone;
}

export function drawKpiRow(
  doc: jsPDF,
  items: PdfKpi[],
  startY: number
): number {
  const { margin } = PDF_LAYOUT;
  const count = Math.max(1, Math.min(items.length, 4));
  const gap = 4;
  const cardWidth = (PDF_CONTENT_WIDTH - gap * (count - 1)) / count;
  const cardHeight = 23;

  items.slice(0, 4).forEach((item, index) => {
    const x = margin + index * (cardWidth + gap);
    const tone = toneColors(item.tone ?? 'primary');

    setFillColor(doc, PDF_COLORS.surface);
    doc.roundedRect(x, startY, cardWidth, cardHeight, 2.2, 2.2, 'F');

    setFillColor(doc, tone.foreground);
    doc.roundedRect(x, startY, cardWidth, 1.2, 0.6, 0.6, 'F');

    setTextColor(doc, PDF_COLORS.muted);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.4);
    doc.text(item.label.toUpperCase(), x + 4, startY + 6.5);

    setTextColor(doc, PDF_COLORS.navy);
    doc.setFont('helvetica', 'bold');
    const valueSize = fitFontSize(
      doc,
      item.value,
      cardWidth - 8,
      12.5,
      8
    );
    doc.setFontSize(valueSize);
    doc.text(item.value, x + 4, startY + 14.5);

    if (item.hint) {
      setTextColor(doc, PDF_COLORS.muted);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(6.6);
      doc.text(item.hint, x + 4, startY + 19.2);
    }
  });

  return startY + cardHeight + 7;
}

export function drawInfoPanel(
  doc: jsPDF,
  title: string,
  entries: PdfInfoEntry[],
  startY: number
): number {
  const { margin } = PDF_LAYOUT;
  const padding = 5;
  const columnGap = 8;
  const columnWidth = (PDF_CONTENT_WIDTH - padding * 2 - columnGap) / 2;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  const rows = Math.ceil(entries.length / 2);
  const rowHeights: number[] = [];

  for (let row = 0; row < rows; row += 1) {
    const left = entries[row * 2];
    const right = entries[row * 2 + 1];
    const leftLines = left ? splitText(doc, left.value, columnWidth) : [];
    const rightLines = right ? splitText(doc, right.value, columnWidth) : [];
    rowHeights.push(
      Math.max(1, leftLines.length, rightLines.length) * 4.2 + 7
    );
  }

  const height =
    13 + rowHeights.reduce((total, value) => total + value, 0) + padding;

  setFillColor(doc, PDF_COLORS.white);
  setDrawColor(doc, PDF_COLORS.border);
  doc.setLineWidth(0.2);
  doc.roundedRect(margin, startY, PDF_CONTENT_WIDTH, height, 2.5, 2.5, 'FD');

  setTextColor(doc, PDF_COLORS.navy);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text(title, margin + padding, startY + 7);

  setDrawColor(doc, PDF_COLORS.primary);
  doc.setLineWidth(0.35);
  doc.line(
    margin + padding,
    startY + 9.5,
    margin + PDF_CONTENT_WIDTH - padding,
    startY + 9.5
  );

  let y = startY + 15;

  entries.forEach((entry, index) => {
    const row = Math.floor(index / 2);
    const column = index % 2;
    const x = margin + padding + column * (columnWidth + columnGap);

    if (column === 0 && index > 0) {
      y += rowHeights[row - 1];
    }

    const currentRowY = column === 0 ? y : y;

    setTextColor(doc, PDF_COLORS.muted);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.4);
    doc.text(entry.label.toUpperCase(), x, currentRowY);

    setTextColor(doc, PDF_COLORS.text);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.8);
    const lines = splitText(doc, entry.value, columnWidth);
    doc.text(lines.slice(0, 3), x, currentRowY + 4.5, {
      lineHeightFactor: 1.2,
    });
  });

  return startY + height + 7;
}

export function drawCallout(
  doc: jsPDF,
  options: {
    title: string;
    text: string;
    tone?: PdfTone;
    startY: number;
  }
): number {
  const { margin } = PDF_LAYOUT;
  const tone = toneColors(options.tone ?? 'primary');
  const textWidth = PDF_CONTENT_WIDTH - 14;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  const lines = splitText(doc, options.text, textWidth);
  const height = 14 + lines.length * 4.3 + 4;

  setFillColor(doc, tone.soft);
  doc.roundedRect(margin, options.startY, PDF_CONTENT_WIDTH, height, 2.2, 2.2, 'F');

  setFillColor(doc, tone.foreground);
  doc.rect(margin, options.startY, 1.6, height, 'F');

  setTextColor(doc, tone.foreground);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  doc.text(options.title.toUpperCase(), margin + 6, options.startY + 6.5);

  setTextColor(doc, PDF_COLORS.text);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(lines, margin + 6, options.startY + 12, {
    lineHeightFactor: 1.25,
  });

  return options.startY + height + 7;
}

export function drawSectionTitle(
  doc: jsPDF,
  title: string,
  startY: number
): number {
  return drawSectionHeading(doc, title, startY + 3);
}

export interface PdfSignatory {
  role: string;
  name?: string;
  date?: string;
  note?: string;
}

export function drawSignatureBlock(
  doc: jsPDF,
  signatories: PdfSignatory[],
  startY: number
): number {
  const { margin } = PDF_LAYOUT;
  const gap = 5;
  const boxWidth = (PDF_CONTENT_WIDTH - gap * 2) / 3;
  const boxHeight = 34;

  signatories.slice(0, 3).forEach((signatory, index) => {
    const x = margin + index * (boxWidth + gap);

    setDrawColor(doc, PDF_COLORS.border);
    doc.setLineWidth(0.2);
    doc.roundedRect(x, startY, boxWidth, boxHeight, 2, 2, 'S');

    setTextColor(doc, PDF_COLORS.muted);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.5);
    doc.text(signatory.role.toUpperCase(), x + 4, startY + 6);

    setTextColor(doc, PDF_COLORS.navy);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.text(signatory.name || 'À compléter', x + 4, startY + 12);

    if (signatory.date) {
      setTextColor(doc, PDF_COLORS.muted);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7);
      doc.text(signatory.date, x + 4, startY + 16.5);
    }

    setDrawColor(doc, PDF_COLORS.border);
    doc.setLineWidth(0.2);
    doc.line(x + 4, startY + 27, x + boxWidth - 4, startY + 27);

    if (signatory.note) {
      setTextColor(doc, PDF_COLORS.muted);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(6.2);
      doc.text(signatory.note, x + 4, startY + 31);
    }
  });

  return startY + boxHeight + 5;
}
