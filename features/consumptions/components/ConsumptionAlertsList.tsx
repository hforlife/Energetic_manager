'use client';

import * as React from 'react';
import type { IconType } from 'react-icons';
import {
  FiAlertTriangle,
  FiTrendingUp,
  FiZap,
  FiShield,
  FiBell,
} from 'react-icons/fi';
import { cn } from '@/lib/utils/cn';
import { useConsumptionStore } from '../store/consumption.store';
import type { ConsumptionAlertStatus } from '../types/consumption-alert.types';
import { formatDateTime } from '@/lib/utils/format';

const alertTypeConfig: Record<AlertType, { label: string; icon: IconType; className: string }> = {
  DEPASSEMENT_SEUIL: { label: 'Dépassement de seuil', icon: FiAlertTriangle, className: 'bg-status-urgent-bg text-status-urgent-fg' },
  VARIATION_ANORMALE: { label: 'Variation anormale', icon: FiTrendingUp, className: 'bg-status-active-bg text-status-active-fg' },
  CONSO_ANORMALE: { label: 'Consommation anormale', icon: FiZap, className: 'bg-status-urgent-bg text-status-urgent-fg' },
  FRAUDE: { label: 'Fraude', icon: FiShield, className: 'bg-muted text-muted-foreground' },
};

const statusConfig: Record<ConsumptionAlertStatus, { label: string; className: string }> = {
  NOUVELLE: { label: 'Nouvelle', className: 'bg-status-urgent-bg text-status-urgent-fg' },
  EN_ATTENTE: { label: 'En attente', className: 'bg-status-active-bg text-status-active-fg' },
  TRAITEE: { label: 'Traitée', className: 'bg-status-success-bg text-status-success-fg' },
};

type AlertType = 'DEPASSEMENT_SEUIL' | 'VARIATION_ANORMALE' | 'CONSO_ANORMALE' | 'FRAUDE';

export function ConsumptionAlertsList() {
  const alerts = useConsumptionStore((s) => s.alerts);
  const consumptions = useConsumptionStore((s) => s.consumptions);
  const isLoading = useConsumptionStore((s) => s.isLoading);
  const fetchAlerts = useConsumptionStore((s) => s.fetchAlerts);

  React.useEffect(() => {
    if (alerts.length === 0) fetchAlerts();
  }, [alerts.length, fetchAlerts]);

  const consumptionById = React.useMemo(
    () => new Map(consumptions.map((consumption) => [consumption.id, consumption])),
    [consumptions]
  );

  const fresh = alerts.filter((a) => a.status === 'NOUVELLE').length;
  const pending = alerts.filter((a) => a.status === 'EN_ATTENTE').length;
  const resolved = alerts.filter((a) => a.status === 'TRAITEE').length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <span className="glass-card p-2 px-3 text-xs text-muted-foreground">
          <span className="font-bold text-status-urgent-fg">{fresh}</span> nouvelle{fresh > 1 ? 's' : ''}
        </span>
        <span className="glass-card p-2 px-3 text-xs text-muted-foreground">
          <span className="font-bold text-status-active-fg">{pending}</span> en attente
        </span>
        <span className="glass-card p-2 px-3 text-xs text-muted-foreground">
          <span className="font-bold text-status-success-fg">{resolved}</span> traitées
        </span>
      </div>

      {isLoading && (
        <div className="space-y-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="glass-card h-16 animate-pulse bg-muted/50" />
          ))}
        </div>
      )}

      {!isLoading && alerts.length === 0 && (
        <div className="glass-card flex flex-col items-center justify-center py-10 text-center">
          <FiBell className="h-10 w-10 text-muted-foreground/40 mb-3" />
          <p className="text-sm text-muted-foreground">Aucune alerte de consommation</p>
        </div>
      )}

      {!isLoading && alerts.length > 0 && (
        <div className="space-y-3">
          {alerts.map((alert) => {
            const typeConfig = alertTypeConfig[alert.alert_type as AlertType] ?? {
              label: alert.alert_type,
              icon: FiBell,
              className: 'bg-muted text-muted-foreground',
            };
            const status = statusConfig[alert.status as ConsumptionAlertStatus] ?? {
              label: alert.status,
              className: 'bg-muted text-muted-foreground',
            };
            const IconComponent = typeConfig.icon;
            const consumption = alert.consumption_id
              ? consumptionById.get(alert.consumption_id)
              : undefined;

            return (
              <div key={alert.id} className="glass-card flex flex-col gap-3 sm:flex-row sm:items-start">
                <div
                  className={cn(
                    'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl backdrop-blur',
                    typeConfig.className
                  )}
                >
                  <IconComponent size={18} />
                </div>

                <div className="flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-foreground">{typeConfig.label}</span>
                    <span className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${status.className}`}>
                      {status.label}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">{alert.message ?? '—'}</p>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                    <span>
                      Compteur :{' '}
                      <span className="font-mono font-semibold text-foreground">
                        {consumption?.meter_number ?? '—'}
                      </span>
                    </span>
                    <span>
                      Abonné :{' '}
                      <span className="font-mono font-semibold text-foreground">
                        {consumption?.subscriber_number ?? '—'}
                      </span>
                      {consumption?.subscriber_name ? (
                        <span className="text-muted-foreground">
                          {' '}— {consumption.subscriber_name}
                        </span>
                      ) : null}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground/70">
                    {alert.created_at ? formatDateTime(alert.created_at) : '—'}
                  </p>
                </div>

                {(alert.threshold_value != null || alert.actual_value != null) && (
                  <div className="flex shrink-0 items-center gap-3 sm:flex-col sm:items-end">
                    {alert.threshold_value != null && (
                      <span className="text-xs text-muted-foreground">
                        Seuil : <span className="font-mono font-semibold text-foreground">{alert.threshold_value.toLocaleString('fr-FR')}</span>
                        {typeof alert.threshold_value === 'number' && alert.threshold_value < 100 ? ' %' : ''}
                      </span>
                    )}
                    {alert.actual_value != null && (
                      <span className="text-xs text-muted-foreground">
                        Relevé :{' '}
                        <span className="font-mono font-semibold text-status-urgent-fg">
                          {alert.actual_value.toLocaleString('fr-FR')}
                        </span>
                        {typeof alert.actual_value === 'number' && alert.actual_value < 100 ? ' %' : ''}
                      </span>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}