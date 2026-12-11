import { userRepository } from '../../users/repositories';
import { subscriberRepository } from '../../subscribers/repositories';
import { meterRepository } from '../../meters/repositories';
import { installationRepository } from '../../installations/repositories';
import { missionRepository } from '../../missions/repositories';
import { incidentRepository } from '../../incidents/repositories';
import { reportRepository } from '../../reports/repositories';
import { auditLogRepository } from '../../audit-logs/repositories';
import type { Distribution, GlobalStatistics } from '../types';

const USER_STATUS_LABELS: Record<string, string> = {
  ACTIVE: 'Actif',
  INACTIVE: 'Inactif',
  SUSPENDED: 'Suspendu',
  PENDING: 'En attente',
};

const SUBSCRIBER_TYPE_LABELS: Record<string, string> = {
  PARTICULIER: 'Particulier',
  ENTREPRISE: 'Entreprise',
  ADMINISTRATION: 'Administration',
  ONG: 'ONG',
};

const METER_STATUS_LABELS: Record<string, string> = {
  EN_SERVICE: 'En service',
  HORS_SERVICE: 'Hors service',
  EN_REPARATION: 'En réparation',
  RETIRE: 'Retiré',
};

const REPORT_STATUS_LABELS: Record<string, string> = {
  BROUILLON: 'Brouillon',
  SOUMIS: 'Soumis',
  VALIDE: 'Validé',
  REJETE: 'Rejeté',
};

const CLOSED_INCIDENT_STATUSES = new Set(['Résolu', 'Clôturé', 'Rejeté', 'Ignoré']);

const MONTH_LABELS = [
  'janv.',
  'févr.',
  'mars',
  'avr.',
  'mai',
  'juin',
  'juil.',
  'août',
  'sept.',
  'oct.',
  'nov.',
  'déc.',
];

function distribution<T>(rows: T[], keyGetter: (row: T) => string): Distribution[] {
  const counts = new Map<string, number>();
  rows.forEach((row) => {
    const key = keyGetter(row);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  });
  return [...counts.entries()]
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value);
}

function monthKey(dateStr?: string | null): string {
  return dateStr ? dateStr.slice(0, 7) : '';
}

function monthLabel(month: string): string {
  const [year, monthIndex] = month.split('-');
  return `${MONTH_LABELS[Number(monthIndex) - 1]} ${year.slice(2)}`;
}

function buildActivityPoints(
  missions: { created_at?: string | null }[],
  incidents: { reported_at?: string | null }[],
  auditLogs: { created_at?: string | null }[]
) {
  const months = new Set<string>([
    ...missions.map((m) => monthKey(m.created_at)),
    ...incidents.map((i) => monthKey(i.reported_at)),
    ...auditLogs.map((a) => monthKey(a.created_at)),
  ]);
  months.delete('');

  return [...months].sort().map((month) => ({
    period: monthLabel(month),
    missions: missions.filter((m) => monthKey(m.created_at) === month).length,
    incidents: incidents.filter((i) => monthKey(i.reported_at) === month).length,
    auditEvents: auditLogs.filter((a) => monthKey(a.created_at) === month).length,
  }));
}

export const statisticsRepository = {
  async getGlobalStatistics(): Promise<GlobalStatistics> {
    const users = await userRepository.listAll();
    const subscribers = await subscriberRepository.listAll();
    const meters = await meterRepository.listAll();
    const installations = await installationRepository.listAll();
    const missions = await missionRepository.listAll();
    const incidents = await incidentRepository.listAll();
    const reports = await reportRepository.listAll();
    const auditLogs = await auditLogRepository.listAll();

    const activeUsers = users.filter((u) => u.status === 'ACTIVE').length;
    const activeSubscribers = subscribers.filter((s) => s.account_status === 'ACTIF').length;
    const activeMeters = meters.filter((m) => m.status === 'EN_SERVICE').length;
    const activeInstallations = installations.filter((i) => i.status === 'ACTIVE').length;

    const missionsInProgress = missions.filter((m) => m.status_name === 'En cours').length;
    const openIncidents = incidents.filter(
      (i) => !CLOSED_INCIDENT_STATUSES.has(i.status_name ?? '')
    ).length;
    const validatedReports = reports.filter((r) => r.status === 'VALIDE').length;

    const kpis: GlobalStatistics['kpis'] = [
      {
        key: 'activeUsers',
        label: 'Utilisateurs actifs',
        value: String(activeUsers),
        sub: `${users.length} au total`,
      },
      {
        key: 'subscribers',
        label: 'Abonnés',
        value: String(subscribers.length),
        sub: `${activeSubscribers} comptes actifs`,
      },
      {
        key: 'activeMeters',
        label: 'Compteurs en service',
        value: String(activeMeters),
        sub: `${meters.length} compteurs`,
      },
      {
        key: 'activeInstallations',
        label: 'Installations actives',
        value: String(activeInstallations),
        sub: `${installations.length} au total`,
      },
      {
        key: 'missionsInProgress',
        label: 'Missions en cours',
        value: String(missionsInProgress),
        sub: `${missions.length} au total`,
      },
      {
        key: 'openIncidents',
        label: 'Incidents ouverts',
        value: String(openIncidents),
        sub: `${incidents.length} signalés`,
      },
      {
        key: 'validatedReports',
        label: 'Rapports validés',
        value: String(validatedReports),
        sub: `${reports.length} au total`,
      },
      {
        key: 'auditEvents',
        label: 'Actions enregistrées',
        value: String(auditLogs.length),
        sub: 'Journal d\'audit',
      },
    ];

    const roleCounts = new Map<string, number>();
    users.forEach((u) => {
      const roles = u.roles.length > 0 ? u.roles.map((r) => r.name) : ['Sans rôle'];
      roles.forEach((role) => roleCounts.set(role, (roleCounts.get(role) ?? 0) + 1));
    });
    const usersByRole = [...roleCounts.entries()]
      .map(([label, value]) => ({ label, value }))
      .sort((a, b) => b.value - a.value);

    return {
      kpis,
      usersByRole,
      usersByStatus: distribution(users, (u) => USER_STATUS_LABELS[u.status] ?? u.status),
      subscribersByType: distribution(
        subscribers,
        (s) => SUBSCRIBER_TYPE_LABELS[s.customer_type] ?? s.customer_type
      ),
      metersByStatus: distribution(meters, (m) => METER_STATUS_LABELS[m.status] ?? m.status),
      missionsByStatus: distribution(missions, (m) => m.status_name ?? 'Inconnu'),
      incidentsByStatus: distribution(incidents, (i) => i.status_name ?? 'Inconnu'),
      reportsByStatus: distribution(reports, (r) => REPORT_STATUS_LABELS[r.status] ?? r.status),
      activitySeries: buildActivityPoints(missions, incidents, auditLogs),
    };
  },
};
