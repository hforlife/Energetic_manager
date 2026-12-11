/**
 * Formatage partagé des dates et des nombres.
 *
 * Le format de date est une *préférence utilisateur* (clé `date_format`
 * de la table `user_preferences`, alimentée par l'API). Elle est appliquée
 * dans toute l'application via `formatDate()` / `formatDateTime()`.
 *
 * Le format courant est stocké dans ce module (et non dans un contexte
 * React) pour rester accessible depuis n'importe quel composant sans
 * créer de dépendance circulaire avec le store des paramètres.
 */

/** Formats de date acceptés par l'application (cf. `SettingsCatalog`). */
export type DateFormat = 'dd/MM/yyyy' | 'yyyy-MM-dd' | 'MM/dd/yyyy';

export const DEFAULT_DATE_FORMAT: DateFormat = 'dd/MM/yyyy';

export const DATE_FORMAT_OPTIONS: Array<{ value: DateFormat; label: string }> = [
  { value: 'dd/MM/yyyy', label: 'JJ/MM/AAAA' },
  { value: 'yyyy-MM-dd', label: 'AAAA-MM-JJ' },
  { value: 'MM/dd/yyyy', label: 'MM/JJ/AAAA' },
];

let currentDateFormat: DateFormat = DEFAULT_DATE_FORMAT;

/**
 * Définit le format de date courant (appelé à chaque chargement des
 * préférences utilisateur). Les valeurs inconnues sont ignorées.
 */
export function setDateFormat(format: string | null | undefined): void {
  if (
    format === 'dd/MM/yyyy' ||
    format === 'yyyy-MM-dd' ||
    format === 'MM/dd/yyyy'
  ) {
    currentDateFormat = format;
  }
}

/** Format de date actuellement appliqué. */
export function getDateFormat(): DateFormat {
  return currentDateFormat;
}

function pad(value: number): string {
  return value < 10 ? `0${value}` : `${value}`;
}

/**
 * Convertit une valeur (ISO, date seule ou Date) en Date.
 * Renvoie `null` si la valeur est absente ou illisible.
 */
function toDate(value: string | Date | null | undefined): Date | null {
  if (!value) return null;

  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }

  // Date seule (`2026-10-21`) :interpretée en heure locale pour éviter
  // un décalage d'un jour selon le fuseau du navigateur.
  const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (dateOnly) {
    return new Date(
      Number(dateOnly[1]),
      Number(dateOnly[2]) - 1,
      Number(dateOnly[3])
    );
  }

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

/**
 * Formate une date selon le format courant (ou le format fourni).
 */
export function formatDate(
  value: string | Date | null | undefined,
  format: DateFormat = currentDateFormat
): string {
  const date = toDate(value);
  if (!date) return '—';

  const day = pad(date.getDate());
  const month = pad(date.getMonth() + 1);
  const year = String(date.getFullYear());

  switch (format) {
    case 'yyyy-MM-dd':
      return `${year}-${month}-${day}`;
    case 'MM/dd/yyyy':
      return `${month}/${day}/${year}`;
    default:
      return `${day}/${month}/${year}`;
  }
}

/**
 * Formate une date et son heure selon le format courant.
 */
export function formatDateTime(
  value: string | Date | null | undefined,
  format: DateFormat = currentDateFormat
): string {
  const date = toDate(value);
  if (!date) return '—';

  return `${formatDate(date, format)} ${pad(date.getHours())}:${pad(
    date.getMinutes()
  )}`;
}

/**
 * Formate un nombre à la française (séparateur de milliers : espace).
 */
export function formatNumber(
  value: number | null | undefined,
  options?: Intl.NumberFormatOptions
): string {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';

  return value.toLocaleString('fr-FR', options);
}

/**
 * Formate un montant en FCFA (unité de la plateforme).
 */
export function formatCurrency(
  value: number | null | undefined,
  options?: Intl.NumberFormatOptions
): string {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';

  return `${formatNumber(value, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
    ...options,
  })} FCFA`;
}
