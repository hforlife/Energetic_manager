/**
 * Types utilises pour charger jsPDF / jspdf-autotable a la demande.
 *
 * Isoles dans un module dedie pour que `client.ts` n'ait pas a importer
 * statiquement la librairie (qui ne doit jamais etre evaluee en SSR).
 */

export type JsPdfModule = typeof import('jspdf');

export type AutoTableModule = typeof import('jspdf-autotable');
