export function resultClassName(code?: string | null): string {
  switch (code) {
    case 'CONFORME':
      return 'bg-status-success-bg text-status-success-fg';
    case 'NON_CONFORME':
      return 'bg-status-urgent-bg text-status-urgent-fg';
    case 'PARTIELLEMENT':
      return 'bg-status-active-bg text-status-active-fg';
    default:
      return 'bg-muted text-muted-foreground';
  }
}

export const generalConditionOptions = ['BON', 'MOYEN', 'MAUVAIS', 'CRITIQUE'] as const;

export const generalConditionLabel: Record<string, string> = {
  BON: 'Bon',
  MOYEN: 'Moyen',
  MAUVAIS: 'Mauvais',
  CRITIQUE: 'Critique',
};

export const locationStatusOptions = ['ACCESSIBLE', 'INACCESSIBLE', 'REFUS_CLIENT', 'OCCUPE'] as const;

export const locationStatusLabel: Record<string, string> = {
  ACCESSIBLE: 'Accessible',
  INACCESSIBLE: 'Inaccessible',
  REFUS_CLIENT: 'Refus client',
  OCCUPE: 'Occupé',
};

export const itemResultOptions = ['CONFORME', 'NON_CONFORME', 'NA'] as const;

export const itemResultLabel: Record<string, string> = {
  CONFORME: 'Conforme',
  NON_CONFORME: 'Non conforme',
  NA: 'N/A',
};