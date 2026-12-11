'use client';

import * as React from 'react';
import { FiSearch, FiBookOpen, FiArrowUpRight, FiArrowDownRight } from 'react-icons/fi';
import { Input } from '@/components/ui/input';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { cn } from '@/lib/utils/cn';
import { useConsumptionStore } from '../store/consumption.store';
import type { PeriodType } from '../types/consumption-statistic.types';
import { monthLabel } from './charts/chartSetup';

const periodTypeConfig: Record<PeriodType, { label: string; className: string }> = {
  MENSUEL: { label: 'Mensuel', className: 'bg-status-active-bg text-status-active-fg' },
  TRIMESTRIEL: { label: 'Trimestriel', className: 'bg-status-success-bg text-status-success-fg' },
  ANNUEL: { label: 'Annuel', className: 'bg-muted text-muted-foreground' },
};

function formatKwh(value: number | null | undefined): string {
  if (value === null || value === undefined) return '—';
  return value.toLocaleString('fr-FR', { maximumFractionDigits: 1 });
}

export function ConsumptionStatisticsTable() {
  const statistics = useConsumptionStore((s) => s.statistics);
  const isLoading = useConsumptionStore((s) => s.isLoading);
  const fetchStatistics = useConsumptionStore((s) => s.fetchStatistics);

  const [search, setSearch] = React.useState('');

  React.useEffect(() => {
    if (statistics.length === 0) fetchStatistics();
  }, [statistics.length, fetchStatistics]);

  const filtered = statistics.filter((s) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return s.period_type.toLowerCase().includes(q) || s.calculated_at.includes(q);
  });

  return (
    <div className="space-y-4">
      <div className="w-full max-w-sm">
        <Input
          leftIcon={FiSearch} className="h-9"
          placeholder="Rechercher dans les statistiques..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {isLoading && (
        <div className="space-y-2">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="glass-card h-14 animate-pulse bg-muted/50" />
          ))}
        </div>
      )}

      {!isLoading && filtered.length === 0 && (
        <div className="glass-card flex flex-col items-center justify-center py-10 text-center">
          <FiBookOpen className="h-10 w-10 text-muted-foreground/40 mb-3" />
          <p className="text-sm text-muted-foreground">Aucune statistique trouvée</p>
        </div>
      )}

      {!isLoading && filtered.length > 0 && (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Mois</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Moyenne (kWh)</TableHead>
              <TableHead>Minimum (kWh)</TableHead>
              <TableHead>Maximum (kWh)</TableHead>
              <TableHead>Variation</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((stat) => {
              const config = periodTypeConfig[stat.period_type];
              const variation = stat.variation_percent;
              return (
                <TableRow key={stat.id}>
                  <TableCell className="text-xs font-medium text-foreground">
                    {monthLabel(stat.calculated_at)}
                  </TableCell>
                  <TableCell>
                    <span
                      className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${config?.className ?? 'bg-muted text-muted-foreground'}`}
                    >
                      {config?.label ?? stat.period_type}
                    </span>
                  </TableCell>
                  <TableCell className="font-mono text-xs">{formatKwh(stat.average_kwh)}</TableCell>
                  <TableCell className="font-mono text-xs">{formatKwh(stat.minimum_kwh)}</TableCell>
                  <TableCell className="font-mono text-xs">{formatKwh(stat.maximum_kwh)}</TableCell>
                  <TableCell>
                    {variation === null || variation === undefined ? (
                      <span className="text-xs text-muted-foreground">—</span>
                    ) : (
                      <span
                        className={cn(
                          'flex items-center gap-1 text-xs font-semibold',
                          variation >= 0 ? 'text-status-urgent-fg' : 'text-status-success-fg'
                        )}
                      >
                        {variation >= 0 ? <FiArrowUpRight size={14} /> : <FiArrowDownRight size={14} />}
                        {variation > 0 ? '+' : ''}
                        {variation.toLocaleString('fr-FR', { maximumFractionDigits: 1 })} %
                      </span>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      )}
    </div>
  );
}