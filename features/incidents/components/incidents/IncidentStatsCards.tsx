'use client';

import * as React from 'react';
import type { IconType } from 'react-icons';
import { FiAlertTriangle, FiClock, FiCheckCircle, FiEyeOff, FiLayers } from 'react-icons/fi';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils/cn';
import { useIncidentsStore } from '../../store/incidents.store';
import { statusClassName } from '../incidentConfig';

interface KpiCardProps {
  label: string;
  value: string;
  sub: string;
  icon: IconType;
  iconClassName: string;
}

function KpiCard({ label, value, sub, icon: IconComponent, iconClassName }: KpiCardProps) {
  return (
    <Card>
      <CardContent className="space-y-0">
        <div className="flex items-center justify-between gap-3">
          <div className="flex flex-col gap-1">
            <p className="text-sm text-muted-foreground">{label}</p>
            <p className="text-2xl font-bold text-foreground">{value}</p>
            <p className="text-xs text-muted-foreground">{sub}</p>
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

const statusIconMap: Record<string, IconType> = {
  NOUVEAU: FiLayers,
  SIGNALE: FiAlertTriangle,
  EN_COURS: FiClock,
  RESOLU: FiCheckCircle,
  CLOTURE: FiCheckCircle,
  REJETE: FiEyeOff,
};

export function IncidentStatsCards() {
  const incidents = useIncidentsStore((s) => s.incidents);
  const incidentStatuses = useIncidentsStore((s) => s.incidentStatuses);
  const fetchIncidents = useIncidentsStore((s) => s.fetchIncidents);
  const fetchIncidentStatuses = useIncidentsStore((s) => s.fetchIncidentStatuses);

  React.useEffect(() => {
    if (incidents.length === 0) fetchIncidents();
    if (incidentStatuses.length === 0) fetchIncidentStatuses();
  }, [incidents.length, incidentStatuses.length, fetchIncidents, fetchIncidentStatuses]);

  const total = incidents.length;

  const cards: KpiCardProps[] = [
    {
      label: 'Total incidents',
      value: total.toLocaleString('fr-FR'),
      sub: 'Tous statuts confondus',
      icon: FiLayers,
      iconClassName: 'bg-status-urgent-bg text-status-urgent-fg',
    },
    ...incidentStatuses.map((status) => {
      const count = incidents.filter((i) => i.status_id === status.id).length;
      const percent = total > 0 ? Math.round((count / total) * 100) : 0;
      return {
        label: status.name,
        value: count.toLocaleString('fr-FR'),
        sub: `${percent} % des incidents`,
        icon: statusIconMap[status.code] ?? FiAlertTriangle,
        iconClassName: statusClassName(status.code),
      };
    }),
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      {cards.map((card) => (
        <KpiCard key={card.label} {...card} />
      ))}
    </div>
  );
}