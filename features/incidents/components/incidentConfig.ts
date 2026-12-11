import type { IncidentPriority } from '../types/incident.types';

export function statusClassName(code?: string | null): string {
  switch (code) {
    case 'NOUVEAU':
      return 'bg-status-active-bg text-status-active-fg';
    case 'SIGNALE':
      return 'bg-status-warning-bg text-status-warning-fg';
    case 'EN_COURS':
      return 'bg-status-urgent-bg text-status-urgent-fg';
    case 'RESOLU':
    case 'CLOTURE':
      return 'bg-status-success-bg text-status-success-fg';
    case 'REJETE':
      return 'bg-muted text-muted-foreground';
    default:
      return 'bg-muted text-muted-foreground';
  }
}

export function priorityConfig(
  priority: IncidentPriority | null | undefined
): { label: string; className: string } {
  switch (priority) {
    case 'URGENTE':
      return { label: 'Urgente', className: 'bg-status-urgent-bg text-status-urgent-fg' };
    case 'HAUTE':
      return { label: 'Haute', className: 'bg-status-urgent-bg/70 text-status-urgent-fg' };
    case 'NORMALE':
      return { label: 'Normale', className: 'bg-status-active-bg text-status-active-fg' };
    case 'BASSE':
      return { label: 'Basse', className: 'bg-muted text-muted-foreground' };
    default:
      return { label: '—', className: 'bg-muted text-muted-foreground' };
  }
}
