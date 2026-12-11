'use client';

import * as React from 'react';
import type { IconType } from 'react-icons';
import {
  FiAlertCircle,
  FiInbox,
  FiUserCheck,
  FiClock,
  FiCheckCircle,
  FiCheckSquare,
} from 'react-icons/fi';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils/cn';
import { useComplaintsStore } from '../store/complaints.store';
import { statusClassName } from './complaintConfig';

interface KpiCardProps {
  label: string;
  value: string;
  sub: string;
  icon: IconType;
  iconClassName: string;
  badge: string;
  badgeClassName: string;
}

function KpiCard({ label, value, sub, icon: IconComponent, iconClassName, badge, badgeClassName }: KpiCardProps) {
  return (
    <Card>
      <CardContent className="space-y-0">
        <div className="flex items-center justify-between">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <p className="text-sm text-muted-foreground">{label}</p>
              <span
                className={cn(
                  'inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider',
                  badgeClassName
                )}
              >
                {badge}
              </span>
            </div>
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

const statusCardConfig: Record<string, { label: string; icon: IconType; iconClassName: string }> = {
  NOUVELLE: { label: 'Nouvelles', icon: FiInbox, iconClassName: 'bg-muted text-muted-foreground' },
  ASSIGNEE: { label: 'Assignées', icon: FiUserCheck, iconClassName: 'bg-status-active-bg text-status-active-fg' },
  EN_COURS: { label: 'En cours', icon: FiClock, iconClassName: 'bg-status-active-bg text-status-active-fg' },
  RESOLUE: { label: 'Résolues', icon: FiCheckCircle, iconClassName: 'bg-status-success-bg text-status-success-fg' },
  CLOTUREE: { label: 'Clôturées', icon: FiCheckSquare, iconClassName: 'bg-muted text-muted-foreground' },
};

const statusOrder = ['NOUVELLE', 'ASSIGNEE', 'EN_COURS', 'RESOLUE', 'CLOTUREE'];

export function ComplaintStatsCards() {
  const complaints = useComplaintsStore((s) => s.complaints);
  const complaintStatuses = useComplaintsStore((s) => s.complaintStatuses);
  const fetchComplaints = useComplaintsStore((s) => s.fetchComplaints);
  const fetchComplaintStatuses = useComplaintsStore((s) => s.fetchComplaintStatuses);

  React.useEffect(() => {
    if (complaints.length === 0) fetchComplaints();
    if (complaintStatuses.length === 0) fetchComplaintStatuses();
  }, [complaints.length, complaintStatuses.length, fetchComplaints, fetchComplaintStatuses]);

  const total = complaints.length;

  const countByStatus = (statusId: string) => complaints.filter((c) => c.status_id === statusId).length;

  const orderedStatuses = [...complaintStatuses].sort(
    (a, b) => statusOrder.indexOf(a.code) - statusOrder.indexOf(b.code)
  );

  const cards: KpiCardProps[] = [
    {
      label: 'Total réclamations',
      value: total.toLocaleString('fr-FR'),
      sub: 'Toutes catégories confondues',
      icon: FiAlertCircle,
      iconClassName: 'bg-secondary/15 text-secondary',
      badge: 'TOUS',
      badgeClassName: 'bg-secondary/15 text-secondary',
    },
    ...orderedStatuses.map((status) => {
      const config = statusCardConfig[status.code] ?? {
        label: status.name,
        icon: FiAlertCircle,
        iconClassName: 'bg-muted text-muted-foreground',
      };
      const count = countByStatus(status.id);
      const pct = total > 0 ? (count / total) * 100 : 0;
      return {
        label: config.label,
        value: count.toLocaleString('fr-FR'),
        sub: `${pct.toLocaleString('fr-FR', { maximumFractionDigits: 1 })} % du total`,
        icon: config.icon,
        iconClassName: config.iconClassName,
        badge: status.code,
        badgeClassName: statusClassName(status.code),
      };
    }),
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {cards.map((card) => (
        <KpiCard key={card.badge} {...card} />
      ))}
    </div>
  );
}