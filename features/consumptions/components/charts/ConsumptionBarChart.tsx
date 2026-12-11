'use client';

import * as React from 'react';
import { Bar } from 'react-chartjs-2';
import type { ChartOptions } from 'chart.js';
import { useConsumptionStore } from '../../store/consumption.store';
import { groupConsumptionsByCustomerType } from './aggregate';
import { useConsumptionTheme } from './chartSetup';
import { ChartShell } from './ChartShell';

export function ConsumptionBarChart() {
  const consumptions = useConsumptionStore((s) => s.consumptions);
  const fetchConsumptions = useConsumptionStore((s) => s.fetchConsumptions);
  const theme = useConsumptionTheme();

  React.useEffect(() => {
    if (consumptions.length === 0) fetchConsumptions();
  }, [consumptions.length, fetchConsumptions]);

  const slices = groupConsumptionsByCustomerType(consumptions);
  const palette = [theme.secondary, theme.tertiary, theme.primary, theme.muted];

  const data = {
    labels: slices.map((s) => s.label),
    datasets: [
      {
        label: 'Consommation (kWh)',
        data: slices.map((s) => s.value),
        backgroundColor: slices.map((_, i) => palette[i % palette.length]),
        borderRadius: 8,
        borderSkipped: false,
      },
    ],
  };

  const options: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: { callbacks: { label: (ctx) => `${ctx.formattedValue} kWh` } },
    },
    scales: {
      x: { grid: { display: false }, ticks: { color: theme.tick } },
      y: {
        grid: { color: theme.grid },
        ticks: { color: theme.tick },
        beginAtZero: true,
      },
    },
  };

  return (
    <ChartShell>
      <Bar data={data} options={options} />
    </ChartShell>
  );
}