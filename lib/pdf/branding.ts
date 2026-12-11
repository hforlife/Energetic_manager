import type { jsPDF } from 'jspdf';
import { setFillColor, setTextColor } from './builder';
import { PDF_COLORS } from './theme';

/**
 * Chargement et composition du logo EDM dans les documents PDF.
 *
 * Le logo est un asset public (`/logo.png`). Il est chargé une seule fois
 * par session navigateur puis mis en cache sous forme de data URL, ce qui
 * évite de refaire un appel réseau à chaque génération de document.
 */

let logoPromise: Promise<string | null> | null = null;

function blobToDataUrl(blob: Blob): Promise<string | null> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () =>
      resolve(typeof reader.result === 'string' ? reader.result : null);
    reader.onerror = () => resolve(null);
    reader.readAsDataURL(blob);
  });
}

export function loadPdfLogo(): Promise<string | null> {
  if (typeof window === 'undefined') return Promise.resolve(null);

  if (!logoPromise) {
    logoPromise = fetch('/logo.png', { cache: 'force-cache' })
      .then((response) => (response.ok ? response.blob() : null))
      .then((blob) => (blob ? blobToDataUrl(blob) : null))
      .catch(() => null);
  }

  return logoPromise;
}

/**
 * Dessine le logo dans un cadre.
 *
 * - `light` : le logo est posé directement sur un fond clair.
 * - `dark` : un médaillon blanc est dessiné derrière le logo pour
 *   conserver sa lisibilité sur le bleu marine de la couverture.
 */
export function drawBrandMark(
  doc: jsPDF,
  logo: string | null,
  x: number,
  y: number,
  width: number,
  height: number,
  variant: 'light' | 'dark' = 'light'
): void {
  if (variant === 'dark') {
    setFillColor(doc, PDF_COLORS.white);
    doc.roundedRect(x - 1.5, y - 1.5, width + 3, height + 3, 2, 2, 'F');
  }

  if (logo) {
    doc.addImage(logo, 'PNG', x, y, width, height);
    return;
  }

  // Repli sans image : monogramme sobre, jamais un espace vide.
  setFillColor(doc, variant === 'dark' ? PDF_COLORS.white : PDF_COLORS.navy);
  doc.roundedRect(x, y, width, height, 2, 2, 'F');
  setTextColor(doc, variant === 'dark' ? PDF_COLORS.navy : PDF_COLORS.white);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(Math.min(width * 0.28, 13));
  doc.text('EDM', x + width / 2, y + height / 2 + 1.2, {
    align: 'center',
  });
}
