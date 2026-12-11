'use client';

import * as React from 'react';
import { FiArrowRight, FiClock } from 'react-icons/fi';
import { useMissionsStore } from '../../store/missions.store';
import { statusClassName } from '../missionConfig';
import { formatDateTime } from '@/lib/utils/format';

export function MissionHistoriesList() {
  const histories = useMissionsStore((s) => s.histories);
  const isLoading = useMissionsStore((s) => s.isLoading);
  const fetchHistories = useMissionsStore((s) => s.fetchHistories);

  React.useEffect(() => {
    if (histories.length === 0) fetchHistories();
  }, [histories.length, fetchHistories]);

  if (isLoading) {
    return (
      <div className="space-y-2">
        {[1, 2, 3].map((i) => (
          <div key={i} className="glass-card h-16 animate-pulse bg-muted/50" />
        ))}
      </div>
    );
  }

  if (histories.length === 0) {
    return (
      <div className="glass-card flex flex-col items-center justify-center py-10 text-center">
        <FiClock className="h-10 w-10 text-muted-foreground/40 mb-3" />
        <p className="text-sm text-muted-foreground">Aucun historique de mission</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {histories.map((history) => (
        <div key={history.id} className="glass-card">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-semibold text-foreground">{history.mission_number ?? '—'}</span>
              <span
                className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${statusClassName(history.old_status)}`}
              >
                {history.old_status_label ?? history.old_status ?? '—'}
              </span>
              <FiArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
              <span
                className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${statusClassName(history.new_status)}`}
              >
                {history.new_status_label ?? history.new_status ?? '—'}
              </span>
            </div>
            <span className="text-xs text-muted-foreground">
              {history.created_at ? formatDateTime(history.created_at) : '—'}
            </span>
          </div>
          {history.comment && <p className="mt-2 text-sm text-muted-foreground">{history.comment}</p>}
          <p className="mt-1 text-xs text-muted-foreground/70">
            Par : {history.user_name ?? 'Système'}
          </p>
        </div>
      ))}
    </div>
  );
}