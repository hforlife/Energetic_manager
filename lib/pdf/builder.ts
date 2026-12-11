import type { jsPDF } from 'jspdf';
import {
  PDF_COLORS,
  PDF_CONTENT_WIDTH,
  PDF_LAYOUT,
  pdfColor,
  type PdfColor,
} from './theme';

/**
 * Briques de composition réutilisables par tous les rapports PDF.
 *
 * Les rapports sont générés **entièrement dans le navigateur** (jsPDF) :
 * le backend ne dispose d'aucun moteur PDF. Chaque module métier fournit
 * son propre builder dans `features/<module>/pdf/`, en s'appuyant sur ces
 * primitives (bandeau d'en-tête, pied de page, blocs d'information,
 * en-têtes de section).
 */

/** Identité EDM affichée sur chaque page. */
export interface PdfIdentity {
  /** Nom de l'application (`general.app_name`). */
  appName: string;
  /** Nom de l'organisation (`organization.name`). */
  organizationName: string;
  /** Coordonnées (adresse, téléphone, e-mail) sur une seule ligne. */
  organizationContact: string;
}

/** Paire libellé / valeur d'un bloc d'information. */
export interface PdfInfoEntry {
  label: string;
  value: string;
}

/** jsPDF enrichi par le plugin autoTable (position du dernier tableau). */
type AutoTableDoc = jsPDF & {
  lastAutoTable?: { finalY?: number };
};

export function setFillColor(
  doc: jsPDF,
  color: PdfColor
): void {
  doc.setFillColor(color[0], color[1], color[2]);
}

export function setDrawColor(
  doc: jsPDF,
  color: PdfColor
): void {
  doc.setDrawColor(color[0], color[1], color[2]);
}

export function setTextColor(
  doc: jsPDF,
  color: PdfColor
): void {
  doc.setTextColor(color[0], color[1], color[2]);
}

/**
 * Bandeau d'en-tête, répété sur toutes les pages.
 */
export function drawHeader(
  doc: jsPDF,
  identity: PdfIdentity,
  reportTitle: string,
  reportReference: string
): void {
  const { margin, pageWidth, headerHeight } = PDF_LAYOUT;

  setFillColor(doc, PDF_COLORS.navy);
  doc.rect(0, 0, pageWidth, headerHeight, 'F');

  setFillColor(doc, PDF_COLORS.primary);
  doc.rect(0, headerHeight - 1.5, pageWidth, 1.5, 'F');

  // Colonne gauche : application + organisation
  setTextColor(doc, PDF_COLORS.white);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text(identity.appName, margin, 12);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.text(identity.organizationName, margin, 17.5);

  if (identity.organizationContact) {
    setTextColor(doc, PDF_COLORS.border);
    doc.setFontSize(7.5);
    doc.text(identity.organizationContact, margin, 22);
  }

  // Colonne droite : titre du rapport + référence
  setTextColor(doc, PDF_COLORS.white);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text(reportTitle, pageWidth - margin, 12, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  setTextColor(doc, PDF_COLORS.border);
  doc.text(reportReference, pageWidth - margin, 17.5, { align: 'right' });
}

/**
 * Pied de page, répété sur toutes les pages (numérotation comprise).
 */
export function drawFooter(
  doc: jsPDF,
  identity: PdfIdentity,
  generatedAt: Date
): void {
  const { margin, pageWidth, pageHeight, footerHeight } = PDF_LAYOUT;
  const lineY = pageHeight - footerHeight;

  setDrawColor(doc, PDF_COLORS.border);
  doc.setLineWidth(0.2);
  doc.line(margin, lineY, pageWidth - margin, lineY);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  setTextColor(doc, PDF_COLORS.muted);

  doc.text(
    `Généré le ${generatedAt.toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })}`,
    margin,
    lineY + 5
  );

  doc.text(identity.appName, pageWidth / 2, lineY + 5, { align: 'center' });

  doc.text(
    `Page ${doc.getCurrentPageInfo().pageNumber} / ${doc.getNumberOfPages()}`,
    pageWidth - margin,
    lineY + 5,
    { align: 'right' }
  );
}

/**
 * Bandeau de titre d'un rapport : titre, sous-titre et trait de séparation.
 * Renvoie l'ordonnée Y à laquelle reprendre la composition.
 */
export function drawTitleBlock(
  doc: jsPDF,
  options: {
    title: string;
    subtitle: string;
    badge?: string;
  }
): number {
  const { margin, contentTop } = PDF_LAYOUT;

  setTextColor(doc, PDF_COLORS.navy);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(19);
  doc.text(options.title, margin, contentTop + 4);

  setTextColor(doc, PDF_COLORS.muted);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(options.subtitle, margin, contentTop + 11);

  const y = contentTop + 17;

  if (options.badge) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    const badgeWidth = doc.getTextWidth(options.badge) + 8;
    setFillColor(doc, PDF_COLORS.primary);
    doc.roundedRect(
      PDF_LAYOUT.pageWidth - margin - badgeWidth,
      contentTop + 1,
      badgeWidth,
      6.5,
      1.5,
      1.5,
      'F'
    );
    setTextColor(doc, PDF_COLORS.white);
    doc.text(
      options.badge,
      PDF_LAYOUT.pageWidth - margin - badgeWidth / 2,
      contentTop + 5.4,
      { align: 'center' }
    );
  }

  setDrawColor(doc, PDF_COLORS.primary);
  doc.setLineWidth(0.6);
  doc.line(margin, y, PDF_LAYOUT.pageWidth - margin, y);

  return y + 8;
}

/**
 * Titre de section + trait de séparation.
 * Renvoie l'ordonnée Y à laquelle reprendre la composition.
 */
export function drawSectionHeading(
  doc: jsPDF,
  title: string,
  y: number
): number {
  const { margin, pageWidth } = PDF_LAYOUT;

  setTextColor(doc, PDF_COLORS.navy);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text(title, margin, y);

  const titleWidth = doc.getTextWidth(title);
  setDrawColor(doc, PDF_COLORS.border);
  doc.setLineWidth(0.2);
  doc.line(
    margin + titleWidth + 3,
    y - 1.2,
    pageWidth - margin,
    y - 1.2
  );

  return y + 6;
}

/**
 * Grille d'informations (2 colonnes) : libellé en petites capitales
 * au-dessus de la valeur.
 * Renvoie l'ordonnée Y à laquelle reprendre la composition.
 */
export function drawInfoGrid(
  doc: jsPDF,
  entries: PdfInfoEntry[],
  startY: number
): number {
  const { margin, pageWidth } = PDF_LAYOUT;
  const columnGap = 8;
  const columnWidth = (PDF_CONTENT_WIDTH - columnGap) / 2;
  const rowHeight = 12;

  entries.forEach((entry, index) => {
    const column = index % 2;
    const row = Math.floor(index / 2);
    const x = margin + column * (columnWidth + columnGap);
    const y = startY + row * rowHeight;

    setTextColor(doc, PDF_COLORS.muted);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    doc.text(entry.label.toUpperCase(), x, y);

    setTextColor(doc, PDF_COLORS.text);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    const lines = doc.splitTextToSize(entry.value, columnWidth) as string[];
    doc.text(lines.slice(0, 2), x, y + 4.8);
  });

  const rows = Math.ceil(entries.length / 2);

  return startY + rows * rowHeight;
}

/**
 * Bloc de texte libre (objectif, description, commentaire...).
 * Renvoie l'ordonnée Y à laquelle reprendre la composition.
 */
export function drawParagraph(
  doc: jsPDF,
  text: string,
  startY: number
): number {
  const { margin } = PDF_LAYOUT;

  setTextColor(doc, PDF_COLORS.text);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);

  const lines = doc.splitTextToSize(text, PDF_CONTENT_WIDTH) as string[];
  doc.text(lines, margin, startY, { lineHeightFactor: 1.35 });

  return startY + lines.length * 4.6 + 2;
}

/**
 * Vérifie qu'il reste assez de place avant d'écrire un bloc ; sinon
 * inserts une nouvelle page et renvoie la nouvelle ordonnée de départ.
 */
export function ensureSpace(
  doc: jsPDF,
  y: number,
  needed: number
): number {
  if (y + needed <= PDF_LAYOUT.contentBottom) return y;

  doc.addPage();
  return PDF_LAYOUT.contentTop;
}

/**
 * Position verticale après le dernier tableau dessiné (autoTable).
 */
export function lastTableY(
  doc: jsPDF,
  fallback: number
): number {
  const table = (doc as AutoTableDoc).lastAutoTable;
  return table?.finalY ?? fallback;
}

/**
 * Options de style communes aux tableaux des rapports (autoTable).
 */
export function tableStyles(): {
  theme: 'grid';
  styles: Record<string, unknown>;
  headStyles: Record<string, unknown>;
  bodyStyles: Record<string, unknown>;
  alternateRowStyles: Record<string, unknown>;
  margin: { top: number; right: number; bottom: number; left: number };
} {
  return {
    theme: 'grid',
    styles: {
      font: 'helvetica',
      lineColor: pdfColor(PDF_COLORS.border),
      lineWidth: 0.1,
      overflow: 'linebreak',
      cellPadding: { top: 2, right: 2, bottom: 2, left: 2 },
    },
    headStyles: {
      fillColor: pdfColor(PDF_COLORS.primary),
      textColor: pdfColor(PDF_COLORS.white),
      fontStyle: 'bold',
      fontSize: 8.5,
      halign: 'left',
      valign: 'middle',
      minCellHeight: 7,
    },
    bodyStyles: {
      fontSize: 8.5,
      textColor: pdfColor(PDF_COLORS.text),
      valign: 'middle',
      minCellHeight: 6,
    },
    alternateRowStyles: {
      fillColor: pdfColor(PDF_COLORS.surface),
    },
    margin: {
      top: PDF_LAYOUT.contentTop,
      right: PDF_LAYOUT.margin,
      bottom: PDF_LAYOUT.footerHeight + 4,
      left: PDF_LAYOUT.margin,
    },
  };
}
