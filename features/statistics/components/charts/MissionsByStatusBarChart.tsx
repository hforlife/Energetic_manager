'use client';

import * as React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { useStatisticsStore } from '../../store/statistics.store';
import { useRechartsTheme } from './rechartsTheme';
import { tooltipContentStyle, tooltipLabelStyle } from './chartShared';

export function MissionsByStatusBarChart() {
  const statistics = useStatisticsStore((s) => s.statistics);
  const fetchStatistics = useStatisticsStore((s) => s.fetchStatistics);
  const theme = useRechartsTheme();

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

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={statistics.missionsByStatus} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={theme.grid} vertical={false} />
        <XAxis
          dataKey="label"
          tick={{ fill: theme.tick, fontSize: 11 }}
          axisLine={{ stroke: theme.border }}
          tickLine={false}
          interval={0}
        />
        <YAxis
          allowDecimals={false}
          tick={{ fill: theme.tick, fontSize: 12 }}
          axisLine={{ stroke: theme.border }}
          tickLine={false}
          width={32}
        />
        <Tooltip
          contentStyle={tooltipContentStyle(theme)}
          labelStyle={tooltipLabelStyle(theme)}
          cursor={{ fill: theme.grid }}
        />
        <Bar dataKey="value" name="Missions" fill={theme.secondary} radius={[4, 4, 0, 0]} maxBarSize={48} />
      </BarChart>
    </ResponsiveContainer>
  );
}