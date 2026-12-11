import type { ComplaintPriority } from '../types/complaint.types';

export function statusClassName(code?: string | null): string {
  switch (code) {
    case 'NOUVELLE':
      return 'bg-muted text-muted-foreground';
    case 'ASSIGNEE':
    case 'EN_COURS':
      return 'bg-status-active-bg text-status-active-fg';
    case 'RESOLUE':
      return 'bg-status-success-bg text-status-success-fg';
    case 'CLOTUREE':
      return 'bg-muted text-muted-foreground';
    default:
      return 'bg-muted text-muted-foreground';
  }
}

export function priorityConfig(
  priority: ComplaintPriority | null | undefined
): { label: string; className: string } {
  switch (priority) {
    case 'CRITIQUE':
      return { label: 'Critique', className: 'bg-status-urgent-bg text-status-urgent-fg' };
    case 'HAUTE':
      return { label: 'Haute', className: 'bg-status-active-bg text-status-active-fg' };
    case 'MOYENNE':
      return { label: 'Moyenne', className: 'bg-muted text-muted-foreground' };
    case 'BASSE':
      return { label: 'Basse', className: 'bg-muted text-muted-foreground' };
    default:
      return { label: '—', className: 'bg-muted text-muted-foreground' };
  }
}

export function channelLabel(channel?: string | null): string {
  switch (channel) {
    case 'MOBILE':
      return 'App mobile';
    case 'AGENCE':
      return 'Agence';
    case 'GUICHET':
      return 'Guichet';
    case 'APPEL':
      return 'Appel';
    default:
      return '—';
  }
}