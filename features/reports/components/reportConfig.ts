import type { ReportStatus } from '../types/report.types';

export function reportStatusClassName(status?: string | null): string {
  switch (status) {
    case 'VALIDE':
      return 'bg-status-success-bg text-status-success-fg';
    case 'SOUMIS':
      return 'bg-status-active-bg text-status-active-fg';
    case 'REJETE':
      return 'bg-status-urgent-bg text-status-urgent-fg';
    default:
      return 'bg-muted text-muted-foreground';
  }
}

export const reportStatusLabel: Record<string, string> = {
  BROUILLON: 'Brouillon',
  SOUMIS: 'Soumis',
  VALIDE: 'Validé',
  REJETE: 'Rejeté',
};

export const reportStatusOptions: ReportStatus[] = ['BROUILLON', 'SOUMIS', 'VALIDE', 'REJETE'];

export const reportStatusTransitions: Record<ReportStatus, ReportStatus[]> = {
  BROUILLON: ['SOUMIS'],
  SOUMIS: ['VALIDE', 'REJETE'],
  REJETE: ['BROUILLON', 'SOUMIS'],
  VALIDE: [],
};

export function reportStatusOptionsFor(status: ReportStatus): ReportStatus[] {
  return [status, ...reportStatusTransitions[status]];
}