import type { jsPDF } from 'jspdf';
import type { AutoTableModule } from './types';
import {
  drawParagraph,
  drawSectionHeading,
  ensureSpace,
  lastTableY,
  setDrawColor,
  setFillColor,
  setTextColor,
  tableStyles,
} from './builder';
import { PDF_COLORS, PDF_CONTENT_WIDTH, PDF_LAYOUT } from './theme';

type AutoTable = AutoTableModule['default'];

function normalizeText(value: string | null | undefined): string {
  return (value ?? '').replace(/\s+/g, ' ').trim();
}

function paragraphHeight(doc: jsPDF, text: string): number {
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  const lines = doc.splitTextToSize(text, PDF_CONTENT_WIDTH) as string[];
  return lines.length * 4.6 + 2;
}

function drawBulletList(
  doc: jsPDF,
  element: Element,
  startY: number,
  ordered: boolean
): number {
  let y = startY;
  const items = Array.from(element.querySelectorAll(':scope > li'));

  items.forEach((item, index) => {
    const text = normalizeText(item.textContent);
    if (!text) return;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    const lines = doc.splitTextToSize(text, PDF_CONTENT_WIDTH - 7) as string[];
    y = ensureSpace(doc, y, lines.length * 4.6 + 2);

    setTextColor(doc, PDF_COLORS.primary);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.text(ordered ? `${index + 1}.` : '•', PDF_LAYOUT.margin, y);

    setTextColor(doc, PDF_COLORS.text);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.text(lines, PDF_LAYOUT.margin + 6, y, { lineHeightFactor: 1.3 });
    y += lines.length * 4.6 + 1.8;
  });

  return y + 2;
}

function drawHtmlTable(
  doc: jsPDF,
  autoTable: AutoTable,
  element: Element,
  startY: number
): number {
  const rows = Array.from(element.querySelectorAll('tr'))
    .map((row) =>
      Array.from(row.querySelectorAll('th, td')).map((cell) =>
        normalizeText(cell.textContent)
      )
    )
    .filter((row) => row.some((cell) => cell.length > 0));

  if (rows.length === 0) return startY;

  const firstRowIsHeader = Array.from(
    element.querySelectorAll('tr')[0]?.querySelectorAll('th') ?? []
  ).length > 0;
  const head = firstRowIsHeader ? [rows[0]] : undefined;
  const body = firstRowIsHeader ? rows.slice(1) : rows;

  autoTable(doc, {
    ...tableStyles(),
    startY,
    head,
    body,
  });

  return lastTableY(doc, startY) + 7;
}

function drawQuote(
  doc: jsPDF,
  text: string,
  startY: number
): number {
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(9.5);
  const lines = doc.splitTextToSize(text, PDF_CONTENT_WIDTH - 10) as string[];
  const height = lines.length * 4.6 + 6;
  const y = ensureSpace(doc, startY, height);

  setFillColor(doc, PDF_COLORS.primarySoft);
  doc.rect(PDF_LAYOUT.margin, y - 3, PDF_CONTENT_WIDTH, height, 'F');
  setFillColor(doc, PDF_COLORS.primary);
  doc.rect(PDF_LAYOUT.margin, y - 3, 1.4, height, 'F');

  setTextColor(doc, PDF_COLORS.text);
  doc.text(lines, PDF_LAYOUT.margin + 6, y + 1, { lineHeightFactor: 1.3 });

  return y + height + 3;
}

function drawElement(
  doc: jsPDF,
  autoTable: AutoTable,
  element: Element,
  startY: number
): number {
  const tag = element.tagName.toLowerCase();
  const text = normalizeText(element.textContent);

  if (['div', 'section', 'article', 'main', 'body'].includes(tag)) {
    let y = startY;
    Array.from(element.children).forEach((child) => {
      y = drawElement(doc, autoTable, child, y);
    });
    if (element.children.length === 0 && text) {
      y = drawParagraph(doc, text, ensureSpace(doc, y, paragraphHeight(doc, text)));
    }
    return y;
  }

  if (tag === 'h1' || tag === 'h2') {
    if (!text) return startY;
    const y = ensureSpace(doc, startY + 2, 14);
    setFillColor(doc, PDF_COLORS.success);
    doc.rect(PDF_LAYOUT.margin, y - 3, 1.4, 3.2, 'F');
    setTextColor(doc, tag === 'h1' ? PDF_COLORS.navy : PDF_COLORS.primary);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(tag === 'h1' ? 12.5 : 10.5);
    doc.text(text, PDF_LAYOUT.margin + 4, y);
    return y + 7.5;
  }

  if (tag === 'h3' || tag === 'h4' || tag === 'h5' || tag === 'h6') {
    if (!text) return startY;
    const y = ensureSpace(doc, startY, 12);
    setTextColor(doc, PDF_COLORS.navy);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text(text, PDF_LAYOUT.margin, y);
    return y + 7;
  }

  if (tag === 'ul' || tag === 'ol') {
    return drawBulletList(doc, element, startY, tag === 'ol');
  }

  if (tag === 'table') {
    return drawHtmlTable(doc, autoTable, element, ensureSpace(doc, startY, 20));
  }

  if (tag === 'blockquote') {
    if (!text) return startY;
    return drawQuote(doc, text, startY);
  }

  if (tag === 'hr') {
    const y = ensureSpace(doc, startY, 8);
    setDrawColor(doc, PDF_COLORS.border);
    doc.setLineWidth(0.2);
    doc.line(PDF_LAYOUT.margin, y, PDF_LAYOUT.pageWidth - PDF_LAYOUT.margin, y);
    return y + 5;
  }

  if (tag === 'br') {
    return startY + 3;
  }

  if (text) {
    const y = ensureSpace(doc, startY, paragraphHeight(doc, text));
    return drawParagraph(doc, text, y);
  }

  return startY;
}

/**
 * Restitue un contenu HTML simple (titres, paragraphes, listes, tableaux,
 * citations) dans le PDF. Les balises inconnues sont aplaties en texte :
 * aucun HTML brut n'est jamais affiché.
 */
export function drawHtmlContent(
  doc: jsPDF,
  autoTable: AutoTable,
  html: string | null | undefined,
  startY: number
): number {
  const content = (html ?? '').trim();

  if (!content) {
    return drawParagraph(
      doc,
      "Aucun contenu détaillé n'a été saisi pour ce rapport.",
      startY
    );
  }

  if (typeof DOMParser === 'undefined') {
    return drawParagraph(doc, normalizeText(content), startY);
  }

  const parsed = new DOMParser().parseFromString(content, 'text/html');
  let y = startY;

  Array.from(parsed.body.children).forEach((element) => {
    y = drawElement(doc, autoTable, element, y);
  });

  if (parsed.body.children.length === 0) {
    const text = normalizeText(parsed.body.textContent);
    if (text) {
      y = drawParagraph(doc, text, ensureSpace(doc, y, paragraphHeight(doc, text)));
    }
  }

  return y;
}
