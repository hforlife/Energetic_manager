'use client';

import * as React from 'react';
import { Doughnut } from 'react-chartjs-2';
import type { ChartOptions } from 'chart.js';
import { useConsumptionStore } from '../../store/consumption.store';
import { groupConsumptionsByCustomerType } from './aggregate';
import { useConsumptionTheme } from './chartSetup';
import { ChartShell } from './ChartShell';

export function ConsumptionDoughnutChart() {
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
        data: slices.map((s) => s.value),
        backgroundColor: slices.map((_, i) => palette[i % palette.length]),
        borderColor: theme.border,
        borderWidth: 2,
      },
    ],
  };

  const options: ChartOptions<'doughnut'> = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '62%',
    plugins: {
      legend: { position: 'bottom', labels: { color: theme.tick, usePointStyle: true, boxWidth: 8 } },
      tooltip: { callbacks: { label: (ctx) => `${ctx.label} : ${ctx.formattedValue} kWh` } },
    },
  };

  return (
    <ChartShell>
      <Doughnut data={data} options={options} />
    </ChartShell>
  );
}