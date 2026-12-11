'use client';

import * as React from 'react';
import { Line } from 'react-chartjs-2';
import type { ChartOptions } from 'chart.js';
import { useConsumptionStore } from '../../store/consumption.store';
import { useConsumptionTheme, monthLabel } from './chartSetup';
import { ChartShell } from './ChartShell';

export function ConsumptionLineChart() {
  const statistics = useConsumptionStore((s) => s.statistics);
  const fetchStatistics = useConsumptionStore((s) => s.fetchStatistics);
  const theme = useConsumptionTheme();

  React.useEffect(() => {
    if (statistics.length === 0) fetchStatistics();
  }, [statistics.length, fetchStatistics]);

  const monthlyStatistics = React.useMemo(
    () =>
      [...statistics]
        .filter((s) => s.period_type === 'MENSUEL')
        .sort((a, b) => a.calculated_at.localeCompare(b.calculated_at)),
    [statistics]
  );

  const labels = monthlyStatistics.map((s) => monthLabel(s.calculated_at));
  const averages = monthlyStatistics.map((s) => s.average_kwh ?? 0);
  const maximums = monthlyStatistics.map((s) => s.maximum_kwh ?? 0);

  const data = {
    labels,
    datasets: [
      {
        label: 'Moyenne mensuelle',
        data: averages,
        borderColor: theme.secondary,
        backgroundColor: theme.withAlpha(theme.secondary, 0.15),
        fill: true,
        tension: 0.35,
        pointRadius: 3,
        pointBackgroundColor: theme.secondary,
      },
      {
        label: 'Maximum mensuel',
        data: maximums,
        borderColor: theme.tertiary,
        backgroundColor: theme.tertiary,
        borderDash: [6, 4],
        fill: false,
        tension: 0.35,
        pointRadius: 2,
      },
    ],
  };

  const options: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: { labels: { color: theme.tick, usePointStyle: true, boxWidth: 8 } },
      tooltip: { callbacks: { label: (ctx) => `${ctx.dataset.label} : ${ctx.formattedValue} kWh` } },
    },
    scales: {
      x: { grid: { color: theme.grid }, ticks: { color: theme.tick } },
      y: {
        grid: { color: theme.grid },
        ticks: { color: theme.tick, callback: (value) => `${value}` },
      },
    },
  };

  return (
    <ChartShell>
      <Line data={data} options={options} />
    </ChartShell>
  );
}