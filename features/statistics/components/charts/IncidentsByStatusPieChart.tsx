'use client';

import * as React from 'react';
import { useStatisticsStore } from '../../store/statistics.store';
import { DistributionPieChart } from './DistributionPieChart';

export function IncidentsByStatusPieChart() {
  const statistics = useStatisticsStore((s) => s.statistics);
  const fetchStatistics = useStatisticsStore((s) => s.fetchStatistics);

  React.useEffect(() => {
    if (!statistics) fetchStatistics();
  }, [statistics, fetchStatistics]);

  if (!statistics) {
    return (
      <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
        Chargement…
      </div>
    );
  }

  return <DistributionPieChart data={statistics.incidentsByStatus} />;
}