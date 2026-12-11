export function documentTypeLabel(type?: string | null): string {
  switch (type) {
    case 'FACTURE':
      return 'Facture';
    case 'CONTRAT':
      return 'Contrat';
    case 'RAPPORT':
      return 'Rapport';
    case 'CERTIFICAT':
      return 'Certificat';
    case 'AUTRE':
      return 'Autre';
    default:
      return type ?? '—';
  }
}

export function documentTypeClassName(type?: string | null): string {
  switch (type) {
    case 'FACTURE':
      return 'bg-status-active-bg text-status-active-fg';
    case 'CONTRAT':
      return 'bg-status-success-bg text-status-success-fg';
    case 'RAPPORT':
      return 'bg-tertiary/15 text-tertiary';
    case 'CERTIFICAT':
      return 'bg-status-urgent-bg text-status-urgent-fg';
    case 'AUTRE':
      return 'bg-muted text-muted-foreground';
    default:
      return 'bg-muted text-muted-foreground';
  }
}

export function entityTypeLabel(type?: string | null): string {
  switch (type) {
    case 'mission':
      return 'Mission';
    case 'inspection':
      return 'Inspection';
    case 'report':
      return 'Rapport';
    case 'complaint':
      return 'Réclamation';
    case 'incident':
      return 'Incident';
    case 'subscriber':
      return 'Abonné';
    case 'installation':
      return 'Installation';
    case 'meter':
      return 'Compteur';
    default:
      return type ?? '—';
  }
}

export const entityTypeOrder = [
  'mission',
  'inspection',
  'report',
  'complaint',
  'incident',
  'subscriber',
  'installation',
  'meter',
] as const;

export function formatFileSize(bytes?: number | null): string {
  if (!bytes || bytes <= 0) return '—';
  if (bytes < 1024) return `${bytes} o`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toLocaleString('fr-FR', { maximumFractionDigits: 0 })} Ko`;
  const mb = kb / 1024;
  return `${mb.toLocaleString('fr-FR', { maximumFractionDigits: 1 })} Mo`;
}