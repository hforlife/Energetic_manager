'use client';

import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import type { Distribution } from '../../types';
import { useRechartsTheme } from './rechartsTheme';
import { tooltipContentStyle, tooltipLabelStyle, chartPalette } from './chartShared';

export function DistributionPieChart({ data }: { data: Distribution[] }) {
  const theme = useRechartsTheme();
  const palette = chartPalette(theme);

  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={data}
          dataKey="value"
          nameKey="label"
          innerRadius="55%"
          outerRadius="85%"
          paddingAngle={2}
          stroke={theme.border}
        >
          {data.map((entry, index) => (
            <Cell key={entry.label} fill={palette[index % palette.length]} />
          ))}
        </Pie>
        <Tooltip contentStyle={tooltipContentStyle(theme)} labelStyle={tooltipLabelStyle(theme)} />
        <Legend wrapperStyle={{ fontSize: 12 }} />
      </PieChart>
    </ResponsiveContainer>
  );
}