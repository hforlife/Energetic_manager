'use client';

import * as React from 'react';
import { FiX, FiCalendar, FiClock, FiUser, FiUsers, FiArrowRight, FiEdit2, FiTrash2, FiFileText } from 'react-icons/fi';
import { Button } from '@/components/ui/button';
import { useAuthStore, hasModulePermission } from '@/features/auth/store/auth.store';
import { statusClassName, priorityConfig, assignmentRoleLabel } from '../missionConfig';
import type { MissionWithLabels } from '../../types/index';
import type { AgentWithLabels } from '../../types/mission-agent.types';
import type { HistoryWithLabels } from '../../types/mission-history.types';
import { formatDate, formatDateTime } from '@/lib/utils/format';

interface MissionDetailModalProps {
  mission: MissionWithLabels;
  agents: AgentWithLabels[];
  histories: HistoryWithLabels[];
  onEdit: () => void;
  onDelete: () => void;
  onClose: () => void;
  onGenerateReport?: () => void;
  isGeneratingReport?: boolean;
}

export function MissionDetailModal({
  mission,
  agents,
  histories,
  onEdit,
  onDelete,
  onClose,
  onGenerateReport,
  isGeneratingReport = false,
}: MissionDetailModalProps) {
  const priority = priorityConfig(mission.priority);

  const currentUser = useAuthStore((s) => s.currentUser);
  const canEdit = hasModulePermission(currentUser, 'missions', 'edit');
  const canDelete = hasModulePermission(currentUser, 'missions', 'delete');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="glass-modal w-full max-w-2xl max-h-[90vh] overflow-y-auto space-y-5 p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-lg font-semibold text-foreground">
              Mission <span className="font-mono">{mission.mission_number}</span>
            </h3>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <span className="inline-block rounded-full bg-muted px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                {mission.mission_type_name ?? '—'}
              </span>
              <span
                className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${statusClassName(mission.status_code)}`}
              >
                {mission.status_name ?? mission.status_code ?? '—'}
              </span>
              <span
                className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${priority.className}`}
              >
                {priority.label}
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            title="Fermer"
          >
            <FiX className="h-5 w-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
              <FiUser className="h-3.5 w-3.5" /> Superviseur
            </p>
            <p className="text-sm text-foreground">{mission.supervisor_name ?? '—'}</p>
          </div>
          <div className="space-y-1.5">
            <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
              <FiUsers className="h-3.5 w-3.5" /> Abonné concerné
            </p>
            <p className="font-mono text-sm text-foreground">{mission.subscriber_number ?? '—'}</p>
          </div>
          <div className="space-y-1.5">
            <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
              <FiCalendar className="h-3.5 w-3.5" /> Date prévue
            </p>
            <p className="text-sm text-foreground">{formatDate(mission.scheduled_date)}</p>
          </div>
          <div className="space-y-1.5">
            <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
              <FiClock className="h-3.5 w-3.5" /> Heure prévue
            </p>
            <p className="text-sm text-foreground">{mission.scheduled_time ?? '—'}</p>
          </div>
        </div>

        <div className="space-y-1.5">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Objectif</p>
          <p className="text-sm text-foreground">{mission.objective ?? '—'}</p>
        </div>

        <div className="space-y-1.5">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Description</p>
          <p className="text-sm text-muted-foreground">{mission.description ?? '—'}</p>
        </div>

        <div className="space-y-2.5">
          <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
            <FiUsers className="h-3.5 w-3.5" /> Agents affectés ({agents.length})
          </p>
          {agents.length === 0 ? (
            <p className="text-sm text-muted-foreground">Aucun agent affecté.</p>
          ) : (
            <div className="space-y-1.5">
              {agents.map((agent) => (
                <div key={agent.id} className="flex items-center justify-between gap-3 rounded-xl border border-border-custom bg-muted/30 px-3 py-2">
                  <span className="text-sm text-foreground">{agent.user_name ?? agent.user_role ?? '—'}</span>
                  <span className="inline-block rounded-full bg-muted px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    {assignmentRoleLabel(agent.assignment_role)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-2.5">
          <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
            <FiArrowRight className="h-3.5 w-3.5" /> Historique ({histories.length})
          </p>
          {histories.length === 0 ? (
            <p className="text-sm text-muted-foreground">Aucun changement de statut.</p>
          ) : (
            <div className="space-y-2">
              {histories.map((history) => (
                <div key={history.id} className="rounded-xl border border-border-custom bg-muted/30 px-3 py-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${statusClassName(history.old_status)}`}
                      >
                        {history.old_status_label ?? history.old_status ?? '—'}
                      </span>
                      <FiArrowRight className="h-3 w-3 text-muted-foreground" />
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
                  {history.comment && <p className="mt-1.5 text-sm text-muted-foreground">{history.comment}</p>}
                  <p className="mt-1 text-xs text-muted-foreground/70">
                    Par : {history.user_name ?? 'Système'}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-wrap justify-end gap-3 pt-2">
          {onGenerateReport && (
            <Button variant="outline" onClick={onGenerateReport} disabled={isGeneratingReport}>
              <FiFileText className="h-4 w-4" />
              {isGeneratingReport ? 'Génération...' : 'Rapport PDF'}
            </Button>
          )}
          {canDelete && (
            <Button variant="outline" onClick={onDelete}>
              <FiTrash2 className="h-4 w-4" />
              Supprimer
            </Button>
          )}
          {canEdit && (
            <Button variant="primary" onClick={onEdit}>
              <FiEdit2 className="h-4 w-4" />
              Modifier
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}