import type { MissionPriority } from '../types/mission.types';

export function statusClassName(code?: string | null): string {
  switch (code) {
    case 'PLANIFIEE':
    case 'ASSIGNEE':
    case 'EN_COURS':
      return 'bg-status-active-bg text-status-active-fg';
    case 'TERMINEE':
      return 'bg-status-success-bg text-status-success-fg';
    case 'ANNULEE':
      return 'bg-muted text-muted-foreground';
    default:
      return 'bg-muted text-muted-foreground';
  }
}

export function priorityConfig(
  priority: MissionPriority | null | undefined
): { label: string; className: string } {
  switch (priority) {
    case 'HAUTE':
      return { label: 'Haute', className: 'bg-status-urgent-bg text-status-urgent-fg' };
    case 'MOYENNE':
      return { label: 'Moyenne', className: 'bg-status-active-bg text-status-active-fg' };
    case 'BASSE':
      return { label: 'Basse', className: 'bg-muted text-muted-foreground' };
    default:
      return { label: '—', className: 'bg-muted text-muted-foreground' };
  }
}

export function assignmentRoleLabel(role?: string | null): string {
  switch (role) {
    case 'TECHNICIEN':
      return 'Technicien';
    case 'CHAUFFEUR':
      return 'Chauffeur';
    case 'GARDE':
      return 'Garde';
    case 'AGENT':
      return 'Agent';
    default:
      return role ?? 'Agent';
  }
}