/**
 * Charte graphique des rapports PDF.
 *
 * Les couleurs reprennent les tokens EDM du design system
 * (`app/globals.css`) : bleu primaire `#0054A6`, bleu marine `#003B73`,
 * vert succès `#009639`.
 *
 * Les couleurs sont stockées sous forme de triplets RGB : c'est le format
 * attendu par les méthodes `setFillColor` / `setTextColor` / `setDrawColor`
 * de jsPDF.
 */

export type PdfColor = readonly [number, number, number];

export const PDF_COLORS = {
  /** Bleu primaire EDM (#0054A6). */
  primary: [0, 84, 166] as PdfColor,
  /** Bleu marine de la barre latérale (#003B73). */
  navy: [0, 59, 115] as PdfColor,
  /** Bleu profond utilisé sur la couverture. */
  navyDeep: [0, 41, 80] as PdfColor,
  /** Bleu de décoration de la couverture. */
  navySoft: [16, 76, 140] as PdfColor,
  /** Vert succès EDM (#009639). */
  success: [0, 150, 57] as PdfColor,
  /** Rouge urgent (statuts en retard, alertes). */
  urgent: [197, 32, 32] as PdfColor,
  /** Orange (avertissements). */
  warning: [201, 122, 0] as PdfColor,
  /** Texte principal. */
  text: [26, 32, 44] as PdfColor,
  /** Texte secondaire (libellés, notes). */
  muted: [107, 114, 128] as PdfColor,
  /** Bordures de tableaux. */
  border: [214, 222, 232] as PdfColor,
  /** Fond alternatif des tableaux / des encarts. */
  surface: [242, 246, 251] as PdfColor,
  /** Fonds teintés des encarts. */
  primarySoft: [234, 243, 251] as PdfColor,
  successSoft: [232, 247, 239] as PdfColor,
  urgentSoft: [253, 235, 235] as PdfColor,
  warningSoft: [255, 247, 230] as PdfColor,
  /** Blanc. */
  white: [255, 255, 255] as PdfColor,
} as const;

/** Géométrie d'une page A4 (mm) et marges de composition. */
export const PDF_LAYOUT = {
  pageWidth: 210,
  pageHeight: 297,
  /** Marge gauche / droite. */
  margin: 15,
  /** Hauteur du bandeau d'en-tête. */
  headerHeight: 24,
  /** Hauteur réservée au pied de page. */
  footerHeight: 16,
  /** Y de départ du contenu (sous l'en-tête). */
  contentTop: 36,
  /** Y maximal du contenu (au-dessus du pied de page). */
  contentBottom: 275,
} as const;

/** Largeur utile de la page (marge gauche + droite déduites). */
export const PDF_CONTENT_WIDTH =
  PDF_LAYOUT.pageWidth - PDF_LAYOUT.margin * 2;

/**
 * Convertit une couleur du theme en triplet RGB mutable, attendu par
 * les options d'autoTable (`Color`).
 */
export function pdfColor(color: PdfColor): [number, number, number] {
  return [color[0], color[1], color[2]];
}
