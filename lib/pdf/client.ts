import type { JsPdfModule, AutoTableModule } from './types';

/**
 * Chargement paresseux de la boite a outils PDF.
 *
 * jsPDF et jspdf-autotable ne sont utiles que dans le navigateur, au
 * moment ou l'utilisateur demande un rapport. Les importer dynamiquement
 * les sort du bundle initial et evite tout evaluation cote serveur
 * (Next.js rend les pages en SSR).
 */

export interface PdfToolkit {
  jsPDF: JsPdfModule['jsPDF'];
  autoTable: AutoTableModule['default'];
}

let toolkitPromise: Promise<PdfToolkit> | null = null;

export function loadPdfToolkit(): Promise<PdfToolkit> {
  if (!toolkitPromise) {
    toolkitPromise = Promise.all([
      import('jspdf'),
      import('jspdf-autotable'),
    ]).then(([jspdf, autotable]) => ({
      jsPDF: jspdf.jsPDF,
      autoTable: autotable.default,
    }));
  }

  return toolkitPromise;
}
