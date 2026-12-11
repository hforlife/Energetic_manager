'use client';

import * as React from 'react';
import type { IconType } from 'react-icons';
import {
  FiUser,
  FiUsers,
  FiZap,
  FiHome,
  FiClipboard,
  FiAlertTriangle,
  FiFileText,
  FiArchive,
} from 'react-icons/fi';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils/cn';
import { useStatisticsStore } from '../store/statistics.store';
import type { StatisticsKpiKey } from '../types';

const KPI_ICONS: Record<StatisticsKpiKey, { icon: IconType; iconClassName: string }> = {
  activeUsers: { icon: FiUser, iconClassName: 'bg-secondary/15 text-secondary' },
  subscribers: { icon: FiUsers, iconClassName: 'bg-status-success-bg text-status-success-fg' },
  activeMeters: { icon: FiZap, iconClassName: 'bg-status-active-bg text-status-active-fg' },
  activeInstallations: { icon: FiHome, iconClassName: 'bg-status-urgent-bg text-status-urgent-fg' },
  missionsInProgress: { icon: FiClipboard, iconClassName: 'bg-secondary/15 text-secondary' },
  openIncidents: { icon: FiAlertTriangle, iconClassName: 'bg-status-urgent-bg text-status-urgent-fg' },
  validatedReports: { icon: FiFileText, iconClassName: 'bg-status-success-bg text-status-success-fg' },
  auditEvents: { icon: FiArchive, iconClassName: 'bg-status-active-bg text-status-active-fg' },
};

export function StatisticsKpiCards() {
  const statistics = useStatisticsStore((s) => s.statistics);
  const fetchStatistics = useStatisticsStore((s) => s.fetchStatistics);

  React.useEffect(() => {
    if (!statistics) fetchStatistics();
  }, [statistics, fetchStatistics]);

  if (!statistics) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="glass-card h-28 animate-pulse bg-muted/50" />
        ))}
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {statistics.kpis.map((kpi) => {
        const { icon: IconComponent, iconClassName } = KPI_ICONS[kpi.key];
        return (
          <Card key={kpi.key}>
            <CardContent className="space-y-0">
              <div className="flex items-center justify-between">
                <div className="flex flex-col gap-1">
                  <p className="text-sm text-muted-foreground">{kpi.label}</p>
                  <p className="text-2xl font-bold text-foreground">{kpi.value}</p>
                  <p className="text-xs text-muted-foreground">{kpi.sub}</p>
                </div>
                <div
                  className={cn(
                    'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl backdrop-blur',
                    iconClassName
                  )}
                >
                  <IconComponent size={20} />
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}