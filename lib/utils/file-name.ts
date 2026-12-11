/**
 * Normalise une chaîne pour en faire un nom de fichier portable.
 *
 * Les accents sont retirés, les caractères non autorisés deviennent des
 * tirets et le résultat est mis en majuscules pour rester lisible dans
 * les téléchargements.
 */
export function sanitizeFileName(
  value: string,
  fallback = 'DOCUMENT'
): string {
  const sanitized = value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^A-Za-z0-9._-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .toUpperCase();

  return sanitized || fallback;
}
