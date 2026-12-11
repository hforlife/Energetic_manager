'use client';

import * as React from 'react';
import { FiFileText, FiSearch, FiUser, FiX, FiAlertCircle } from 'react-icons/fi';
import { Input } from '@/components/ui/input';
import { useAuditLogsStore } from '../store/audit-logs.store';
import type { AuditLogWithLabels } from '../types/audit-log.types';
import { formatDateTime } from '@/lib/utils/format';

const actionConfig: Record<string, { label: string; className: string }> = {
  CREATE: { label: 'Création', className: 'bg-status-success-bg text-status-success-fg' },
  UPDATE: { label: 'Modification', className: 'bg-status-active-bg text-status-active-fg' },
  DELETE: { label: 'Suppression', className: 'bg-status-urgent-bg text-status-urgent-fg' },
  LOGIN: { label: 'Connexion', className: 'bg-muted text-muted-foreground' },
  EXPORT: { label: 'Export', className: 'bg-secondary/10 text-secondary' },
};

const actionOptions = ['CREATE', 'UPDATE', 'DELETE', 'LOGIN', 'EXPORT'];

const entityTypeLabel: Record<string, string> = {
  subscriber: 'Abonné',
  installation: 'Installation',
  meter: 'Compteur',
  mission: 'Mission',
  inspection: 'Inspection',
  complaint: 'Réclamation',
  incident: 'Incident',
  consumption: 'Consommation',
  document: 'Document',
  report: 'Rapport',
  user: 'Utilisateur',
};

export function AuditLogsView() {
  const logs = useAuditLogsStore((s) => s.logs);
  const isLoading = useAuditLogsStore((s) => s.isLoading);
  const error = useAuditLogsStore((s) => s.error);
  const fetchLogs = useAuditLogsStore((s) => s.fetchLogs);
  const clearError = useAuditLogsStore((s) => s.clearError);

  const [search, setSearch] = React.useState('');
  const [actionFilter, setActionFilter] = React.useState('ALL');
  const [entityFilter, setEntityFilter] = React.useState('ALL');

  React.useEffect(() => {
    if (logs.length === 0) fetchLogs();
  }, [logs.length, fetchLogs]);

  const entityTypes = React.useMemo(
    () => Array.from(new Set(logs.map((log) => log.entity_type))).sort(),
    [logs]
  );

  const filteredLogs = logs.filter((log) => {
    if (actionFilter !== 'ALL' && log.action !== actionFilter) return false;
    if (entityFilter !== 'ALL' && log.entity_type !== entityFilter) return false;
    if (!search) return true;
    const q = search.toLowerCase();
    const userName = log.user_name ?? 'Système';
    return (
      log.action.toLowerCase().includes(q) ||
      log.entity_type.toLowerCase().includes(q) ||
      userName.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl shrink-0 bg-secondary/10 text-secondary">
          <FiFileText className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-xl font-semibold text-foreground">Journal d&apos;audit</h1>
          <p className="text-sm text-muted-foreground">
            Historique des actions effectuées dans le système
          </p>
        </div>
      </div>

      {error && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-danger/30 bg-status-urgent-bg px-4 py-3 text-sm text-status-urgent-fg">
          <span className="flex items-center gap-2">
            <FiAlertCircle className="h-4 w-4 shrink-0" />
            {error}
          </span>
          <button
            type="button"
            onClick={clearError}
            className="shrink-0 rounded-lg p-1 transition-colors hover:bg-white/10"
            title="Fermer"
          >
            <FiX className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <div className="w-full max-w-sm">
          <Input
            leftIcon={FiSearch} className="h-9"
            placeholder="Rechercher dans le journal..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          value={actionFilter}
          onChange={(e) => setActionFilter(e.target.value)}
          className="input-base h-9 w-auto text-xs shrink-0"
        >
          <option value="ALL">Toutes les actions</option>
          {actionOptions.map((action) => (
            <option key={action} value={action}>
              {actionConfig[action]?.label ?? action}
            </option>
          ))}
        </select>
        <select
          value={entityFilter}
          onChange={(e) => setEntityFilter(e.target.value)}
          className="input-base h-9 w-auto text-xs shrink-0"
        >
          <option value="ALL">Toutes les entités</option>
          {entityTypes.map((type) => (
            <option key={type} value={type}>
              {entityTypeLabel[type] ?? type}
            </option>
          ))}
        </select>
      </div>

      {isLoading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="glass-card h-36 animate-pulse bg-muted/50" />
          ))}
        </div>
      )}

      {!isLoading && filteredLogs.length === 0 && (
        <div className="glass-card flex flex-col items-center justify-center py-10 text-center">
          <FiFileText className="h-10 w-10 text-muted-foreground/40 mb-3" />
          <p className="text-sm text-muted-foreground">Aucune action enregistrée</p>
        </div>
      )}

      {!isLoading && filteredLogs.length > 0 && (
        <div className="flex flex-row flex-wrap gap-4">
          {filteredLogs.map((log) => (
            <AuditLogItem key={log.id} log={log} />
          ))}
        </div>
      )}
    </div>
  );
}

function AuditLogItem({ log }: { log: AuditLogWithLabels }) {
  const action = actionConfig[log.action] ?? { label: log.action, className: 'bg-muted text-muted-foreground' };
  const userName = log.user_name ?? 'Système';

  return (
    <div className="glass-card w-full sm:w-[calc(50%-0.5rem)] lg:w-[calc(33.333%-0.67rem)]">
      <div className="flex items-start gap-3 mb-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-muted text-muted-foreground">
          <FiUser className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <span className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold ${action.className}`}>
            {action.label}
          </span>
          <p className="text-sm font-semibold text-foreground mt-1 truncate">
            {entityTypeLabel[log.entity_type] ?? log.entity_type}
          </p>
        </div>
      </div>

      <div className="space-y-1.5 text-xs text-muted-foreground">
        <p>{userName}</p>
        {log.ip_address && <p className="font-mono text-muted-foreground/60">{log.ip_address}</p>}
      </div>

      <p className="text-[11px] text-muted-foreground/50 mt-3 pt-3 border-t border-border-custom">
        {log.created_at ? formatDateTime(log.created_at) : '—'}
      </p>
    </div>
  );
}