/**
 * Telechargement d'un fichier servie par l'API.
 *
 * Le backend renvoie le PDF avec l'en-tete `Content-Disposition:
 * attachment` : la navigation declenche le telechargement sans quitter
 * l'application. On passe par une balise <a> plutot que `window.open`
 * pour ne pas etre bloque par le bloqueur de fenetres emergeantes
 * (l'ouverture intervient apres plusieurs `await`).
 */
export function openDownload(url: string): void {
  if (typeof document === 'undefined' || !url) return;

  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.target = '_blank';
  anchor.rel = 'noopener noreferrer';
  anchor.style.display = 'none';

  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
}

/**
 * Telecharge un blob genere cote navigateur (rapport, facture, export).
 *
 * Le blob est libere apres le clic pour ne pas conserver de grandes
 * chaines binaires en memoire pendant toute la session.
 */
export function downloadBlob(blob: Blob, fileName: string): void {
  if (typeof document === 'undefined' || !blob) return;

  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  anchor.rel = 'noopener noreferrer';
  anchor.style.display = 'none';

  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();

  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
