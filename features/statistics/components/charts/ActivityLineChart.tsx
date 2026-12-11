'use client';

import * as React from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { useStatisticsStore } from '../../store/statistics.store';
import { useRechartsTheme } from './rechartsTheme';
import { tooltipContentStyle, tooltipLabelStyle } from './chartShared';

export function ActivityLineChart() {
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
      <LineChart data={statistics.activitySeries} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={theme.grid} vertical={false} />
        <XAxis
          dataKey="period"
          tick={{ fill: theme.tick, fontSize: 12 }}
          axisLine={{ stroke: theme.border }}
          tickLine={false}
        />
        <YAxis
          allowDecimals={false}
          tick={{ fill: theme.tick, fontSize: 12 }}
          axisLine={{ stroke: theme.border }}
          tickLine={false}
          width={32}
        />
        <Tooltip
          cursor={{ stroke: theme.muted }}
          contentStyle={tooltipContentStyle(theme)}
          labelStyle={tooltipLabelStyle(theme)}
        />
        <Legend wrapperStyle={{ fontSize: 12 }} iconType="circle" iconSize={8} />
        <Line
          type="monotone"
          dataKey="missions"
          name="Missions"
          stroke={theme.secondary}
          strokeWidth={2}
          dot={{ r: 3, fill: theme.secondary }}
        />
        <Line
          type="monotone"
          dataKey="incidents"
          name="Incidents"
          stroke={theme.tertiary}
          strokeWidth={2}
          dot={{ r: 3, fill: theme.tertiary }}
        />
        <Line
          type="monotone"
          dataKey="auditEvents"
          name="Journal d'audit"
          stroke={theme.muted}
          strokeWidth={2}
          strokeDasharray="5 4"
          dot={{ r: 2 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}