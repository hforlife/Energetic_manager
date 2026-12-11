export type StatisticsKpiKey =
  | 'activeUsers'
  | 'subscribers'
  | 'activeMeters'
  | 'activeInstallations'
  | 'missionsInProgress'
  | 'openIncidents'
  | 'validatedReports'
  | 'auditEvents';

export interface StatisticsKpi {
  key: StatisticsKpiKey;
  label: string;
  value: string;
  sub: string;
}

export interface Distribution {
  label: string;
  value: number;
}

export interface ActivityPoint {
  period: string;
  missions: number;
  incidents: number;
  auditEvents: number;
}

export interface GlobalStatistics {
  kpis: StatisticsKpi[];
  usersByRole: Distribution[];
  usersByStatus: Distribution[];
  subscribersByType: Distribution[];
  metersByStatus: Distribution[];
  missionsByStatus: Distribution[];
  incidentsByStatus: Distribution[];
  reportsByStatus: Distribution[];
  activitySeries: ActivityPoint[];
}