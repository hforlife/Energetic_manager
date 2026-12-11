'use client';

import * as React from 'react';
import type { IconType } from 'react-icons';
import { FiZap, FiTrendingUp, FiActivity, FiBarChart2, FiArrowDownRight, FiArrowUpRight } from 'react-icons/fi';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils/cn';
import { useConsumptionStore } from '../store/consumption.store';

interface KpiCardProps {
  label: string;
  value: string;
  sub: string;
  icon: IconType;
  iconClassName: string;
  trend?: { value: string; positive?: boolean; direction?: 'up' | 'down' };
}

function KpiCard({ label, value, sub, icon: IconComponent, iconClassName, trend }: KpiCardProps) {
  const TrendIcon = trend?.direction === 'down' ? FiArrowDownRight : FiArrowUpRight;

  return (
    <Card>
      <CardContent className="space-y-0">
        <div className="flex items-center justify-between">
          <div className="flex flex-col gap-1">
            <p className="text-sm text-muted-foreground">{label}</p>
            <p className="text-2xl font-bold text-foreground">{value}</p>
            <p className="text-xs text-muted-foreground">{sub}</p>
            {trend && (
              <p
                className={cn(
                  'flex items-center gap-1 text-xs font-medium mt-1',
                  trend.positive ? 'text-status-urgent-fg' : 'text-status-success-fg'
                )}
              >
                <span className="inline-flex shrink-0 items-center">
                  <TrendIcon size={14} />
                </span>
                <span>{trend.value}</span>
              </p>
            )}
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
}

function formatKwh(value: number): string {
  return `${value.toLocaleString('fr-FR', { maximumFractionDigits: 0 })} kWh`;
}

export function ConsumptionStatsCards() {
  const consumptions = useConsumptionStore((s) => s.consumptions);
  const statistics = useConsumptionStore((s) => s.statistics);
  const fetchConsumptions = useConsumptionStore((s) => s.fetchConsumptions);
  const fetchStatistics = useConsumptionStore((s) => s.fetchStatistics);

  React.useEffect(() => {
    if (consumptions.length === 0) fetchConsumptions();
    if (statistics.length === 0) fetchStatistics();
  }, [consumptions.length, statistics.length, fetchConsumptions, fetchStatistics]);

  const total = consumptions.reduce((sum, c) => sum + (c.consumption_kwh ?? 0), 0);
  const subscriberCount = new Set(consumptions.map((c) => c.subscriber_id)).size;
  const average = subscriberCount > 0 ? total / subscriberCount : 0;

  const maxRecord = consumptions.reduce<typeof consumptions[number] | null>(
    (max, c) => (max === null || c.consumption_kwh > max.consumption_kwh ? c : max),
    null
  );

  const monthly = statistics
    .filter((s) => s.period_type === 'MENSUEL')
    .sort((a, b) => b.calculated_at.localeCompare(a.calculated_at));
  const lastVariation = monthly.find((s) => s.variation_percent !== null)?.variation_percent ?? 0;

  const cards: KpiCardProps[] = [
    {
      label: 'Consommation enregistrée',
      value: formatKwh(total),
      sub: `Sur ${consumptions.length} relevés`,
      icon: FiZap,
      iconClassName: 'bg-secondary/15 text-secondary',
    },
    {
      label: 'Moyenne par abonné',
      value: formatKwh(average),
      sub: `${subscriberCount} abonnés actifs`,
      icon: FiTrendingUp,
      iconClassName: 'bg-status-success-bg text-status-success-fg',
    },
    {
      label: 'Maximum sur la période',
      value: maxRecord ? formatKwh(maxRecord.consumption_kwh) : '—',
      sub: maxRecord ? `${maxRecord.subscriber_number ?? '—'} · ${maxRecord.customer_type ?? ''}` : 'Aucune donnée',
      icon: FiActivity,
      iconClassName: 'bg-status-active-bg text-status-active-fg',
    },
    {
      label: 'Variation mensuelle',
      value: `${lastVariation > 0 ? '+' : ''}${lastVariation.toLocaleString('fr-FR', { maximumFractionDigits: 1 })} %`,
      sub: 'vs mois précédent',
      icon: FiBarChart2,
      iconClassName: 'bg-status-urgent-bg text-status-urgent-fg',
      trend: {
        value: lastVariation > 0 ? 'En hausse' : 'En baisse',
        positive: lastVariation > 0,
        direction: lastVariation > 0 ? 'up' : 'down',
      },
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => (
        <KpiCard key={card.label} {...card} />
      ))}
    </div>
  );
}