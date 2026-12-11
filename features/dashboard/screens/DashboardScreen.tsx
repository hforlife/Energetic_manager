'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  FiGrid,
  FiUsers,
  FiZap,
  FiClipboard,
  FiArrowRight,
  FiClock,
  FiActivity,
  FiBell,
} from 'react-icons/fi';
import { StatCard } from '../components/StatCard';
import { cn } from '@/lib/utils/cn';
import { useStatisticsStore } from '@/features/statistics/store/statistics.store';
import { useMissionsStore } from '@/features/missions/store/missions.store';
import { useAuditLogsStore } from '@/features/audit-logs/store/audit-logs.store';
import { useNotificationsStore } from '@/features/notifications/store/notifications.store';
import type { MissionWithLabels } from '@/features/missions/types/mission.types';
import type { AuditLog } from '@/features/audit-logs/types/audit-log.types';
import { formatDate } from '@/lib/utils/format';

const STATUS_BADGE: Record<string, string> = {
  'Planifiée': 'bg-status-active-bg text-status-active-fg',
  'Assignée': 'bg-status-active-bg text-status-active-fg',
  'En cours': 'bg-secondary/15 text-secondary',
  'Terminée': 'bg-status-success-bg text-status-success-fg',
  'Annulée': 'bg-status-urgent-bg text-status-urgent-fg',
};

const AUDIT_ACTION_LABELS: Record<string, string> = {
  CREATE: 'Création',
  UPDATE: 'Modification',
  DELETE: 'Suppression',
  LOGIN: 'Connexion',
  EXPORT: 'Export',
};

const AUDIT_ACTION_BADGE: Record<string, string> = {
  CREATE: 'bg-status-success-bg text-status-success-fg',
  UPDATE: 'bg-status-active-bg text-status-active-fg',
  DELETE: 'bg-status-urgent-bg text-status-urgent-fg',
  LOGIN: 'bg-secondary/15 text-secondary',
  EXPORT: 'bg-status-active-bg text-status-active-fg',
};

function formatRelativeDate(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return "à l'instant";
  if (diffMin < 60) return `il y a ${diffMin} min`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `il y a ${diffHours}h`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `il y a ${diffDays}j`;
  return formatDate(dateStr);
}

export default function DashboardScreen() {
  const statistics = useStatisticsStore((s) => s.statistics);
  const fetchStatistics = useStatisticsStore((s) => s.fetchStatistics);
  const missions = useMissionsStore((s) => s.missions);
  const fetchMissions = useMissionsStore((s) => s.fetchMissions);
  const logs = useAuditLogsStore((s) => s.logs);
  const fetchLogs = useAuditLogsStore((s) => s.fetchLogs);
  const unreadCount = useNotificationsStore((s) => s.unreadCount);
  const fetchUnreadCount = useNotificationsStore((s) => s.fetchUnreadCount);

  React.useEffect(() => {
    if (!statistics) fetchStatistics();
    if (missions.length === 0) fetchMissions();
    if (logs.length === 0) fetchLogs();
    fetchUnreadCount();
  }, [statistics, missions.length, logs.length, fetchStatistics, fetchMissions, fetchLogs, fetchUnreadCount]);

  const recentMissions = React.useMemo(() => {
    return [...missions]
      .sort((a, b) => new Date(b.created_at ?? 0).getTime() - new Date(a.created_at ?? 0).getTime())
      .slice(0, 5);
  }, [missions]);

  const recentLogs = React.useMemo(() => {
    return [...logs]
      .sort((a, b) => new Date(b.created_at ?? 0).getTime() - new Date(a.created_at ?? 0).getTime())
      .slice(0, 5);
  }, [logs]);

  const activeMissions = missions.filter((m) => m.status_name === 'En cours' || m.status_name === 'Assignée').length;
  const completedMissions = missions.filter((m) => m.status_name === 'Terminée').length;

  const kpis = statistics?.kpis ?? [];
  const kpiMap = Object.fromEntries(kpis.map((k) => [k.key, k]));

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-secondary/10 text-secondary">
          <FiGrid className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-xl font-semibold text-foreground">Tableau de bord</h1>
          <p className="text-sm text-muted-foreground">Vue d&apos;ensemble du système</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Utilisateurs actifs"
          value={kpiMap['activeUsers']?.value ?? '—'}
          icon={FiUsers}
          trend={kpiMap['activeUsers'] ? { value: kpiMap['activeUsers'].sub } : undefined}
        />
        <StatCard
          label="Compteurs en service"
          value={kpiMap['activeMeters']?.value ?? '—'}
          icon={FiZap}
          trend={kpiMap['activeMeters'] ? { value: kpiMap['activeMeters'].sub } : undefined}
        />
        <StatCard
          label="Missions en cours"
          value={String(activeMissions)}
          icon={FiClipboard}
          trend={{ value: `${completedMissions} terminées` }}
        />
        <StatCard
          label="Notifications non lues"
          value={unreadCount}
          icon={FiBell}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <FiClock className="h-4 w-4 text-muted-foreground" />
              Tâches récentes
            </h2>
            <Link
              href="/missions"
              className="text-xs text-secondary hover:underline flex items-center gap-1"
            >
              Voir tout <FiArrowRight size={12} />
            </Link>
          </div>

          <div className="space-y-2">
            {recentMissions.length === 0 &&
              Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="glass-card h-16 animate-pulse bg-muted/50" />
              ))}

            {recentMissions.map((mission) => (
              <MissionRow key={mission.id} mission={mission} />
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <FiActivity className="h-4 w-4 text-muted-foreground" />
              Activité récente
            </h2>
            <Link
              href="/audit-logs"
              className="text-xs text-secondary hover:underline flex items-center gap-1"
            >
              Journal <FiArrowRight size={12} />
            </Link>
          </div>

          <div className="space-y-2">
            {recentLogs.length === 0 &&
              Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="glass-card h-16 animate-pulse bg-muted/50" />
              ))}

            {recentLogs.map((log) => (
              <AuditLogRow key={log.id} log={log} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function MissionRow({ mission }: { mission: MissionWithLabels }) {
  const badgeClass = STATUS_BADGE[mission.status_name ?? ''] ?? 'bg-muted text-muted-foreground';

  return (
    <Link href="/missions" className="glass-card flex items-center gap-4 hover:border-secondary/40 transition-colors">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-secondary/10 text-secondary">
        <FiClipboard size={16} />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="text-sm font-medium text-foreground truncate">
            {mission.mission_number}
          </p>
          <span className={cn('inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold', badgeClass)}>
            {mission.status_name ?? '—'}
          </span>
        </div>
        <p className="text-xs text-muted-foreground truncate">
          {mission.mission_type_name ?? '—'}
          {mission.subscriber_number ? ` · ${mission.subscriber_number}` : ''}
        </p>
      </div>
      <p className="text-[11px] text-muted-foreground whitespace-nowrap shrink-0">
        {mission.created_at ? formatRelativeDate(mission.created_at) : '—'}
      </p>
    </Link>
  );
}

function AuditLogRow({ log }: { log: AuditLog }) {
  const badgeClass = AUDIT_ACTION_BADGE[log.action] ?? 'bg-muted text-muted-foreground';

  return (
    <div className="glass-card flex items-center gap-3 p-3">
      <span className={cn('inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold', badgeClass)}>
        {AUDIT_ACTION_LABELS[log.action] ?? log.action}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-xs text-foreground truncate">
          {log.entity_type}
        </p>
        <p className="text-[11px] text-muted-foreground">
          {log.created_at ? formatRelativeDate(log.created_at) : '—'}
        </p>
      </div>
    </div>
  );
}