'use client';

import * as React from 'react';
import { FiPlus, FiSearch, FiClipboard, FiEdit2, FiTrash2, FiUsers, FiEye, FiFileText, FiChevronLeft, FiChevronRight, FiX } from 'react-icons/fi';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { useMissionsStore } from '../../store/missions.store';
import { useAuthStore, hasModulePermission } from '@/features/auth/store/auth.store';import { MissionForm } from './MissionForm';
import { MissionDeleteDialog } from './MissionDeleteDialog';
import { MissionDetailModal } from './MissionDetailModal';
import { statusClassName, priorityConfig } from '../missionConfig';
import type { MissionWithLabels, CreateMissionPayload, AgentAssignmentPayload } from '../../types/index';
import { formatDate } from '@/lib/utils/format';
import { FeedbackToast, type FeedbackMessage } from '@/components/ui/feedback-toast';

const PAGE_SIZE = 10;

export function MissionTable() {
  const currentUser = useAuthStore((s) => s.currentUser);
  const missions = useMissionsStore((s) => s.missions);
  const missionTypes = useMissionsStore((s) => s.missionTypes);
  const missionStatuses = useMissionsStore((s) => s.missionStatuses);
  const staff = useMissionsStore((s) => s.staff);
  const agents = useMissionsStore((s) => s.agents);
  const histories = useMissionsStore((s) => s.histories);
  const isLoading = useMissionsStore((s) => s.isLoading);
  const error = useMissionsStore((s) => s.error);
  const clearError = useMissionsStore((s) => s.clearError);

  const fetchMissions = useMissionsStore((s) => s.fetchMissions);
  const fetchMissionTypes = useMissionsStore((s) => s.fetchMissionTypes);
  const fetchMissionStatuses = useMissionsStore((s) => s.fetchMissionStatuses);
  const fetchStaff = useMissionsStore((s) => s.fetchStaff);
  const fetchAgents = useMissionsStore((s) => s.fetchAgents);
  const fetchHistories = useMissionsStore((s) => s.fetchHistories);
  const createMission = useMissionsStore((s) => s.createMission);
  const updateMission = useMissionsStore((s) => s.updateMission);
  const deleteMission = useMissionsStore((s) => s.deleteMission);
  const updateMissionStatus = useMissionsStore((s) => s.updateMissionStatus);
  const generateMissionReport = useMissionsStore((s) => s.generateMissionReport);

  const canCreate = hasModulePermission(currentUser, 'missions', 'create');
  const canEdit = hasModulePermission(currentUser, 'missions', 'edit');
  const canDelete = hasModulePermission(currentUser, 'missions', 'delete');

  const [search, setSearch] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState('');
  const [typeFilter, setTypeFilter] = React.useState('');
  const [priorityFilter, setPriorityFilter] = React.useState('');
  const [page, setPage] = React.useState(1);
  const [showForm, setShowForm] = React.useState(false);
  const [editing, setEditing] = React.useState<MissionWithLabels | null>(null);
  const [detailMission, setDetailMission] = React.useState<MissionWithLabels | null>(null);
  const [missionToDelete, setMissionToDelete] = React.useState<MissionWithLabels | null>(null);
  const [generatingId, setGeneratingId] = React.useState<string | null>(null);
  const [feedback, setFeedback] = React.useState<FeedbackMessage | null>(null);

  React.useEffect(() => {
    if (missions.length === 0) fetchMissions();
    if (missionTypes.length === 0) fetchMissionTypes();
    if (missionStatuses.length === 0) fetchMissionStatuses();
    if (staff.length === 0) fetchStaff();
    if (agents.length === 0) fetchAgents();
    if (histories.length === 0) fetchHistories();
  }, [
    missions.length,
    missionTypes.length,
    missionStatuses.length,
    staff.length,
    agents.length,
    histories.length,
    fetchMissions,
    fetchMissionTypes,
    fetchMissionStatuses,
    fetchStaff,
    fetchAgents,
    fetchHistories,
  ]);

  React.useEffect(() => {
    if (!feedback) return;
    const timeout = window.setTimeout(
      () => setFeedback(null),
      feedback.type === 'success' ? 6000 : 9000
    );
    return () => window.clearTimeout(timeout);
  }, [feedback]);

  const hasActiveFilters = Boolean(search || statusFilter || typeFilter || priorityFilter);

  const updateSearch = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const updateStatusFilter = (value: string) => {
    setStatusFilter(value);
    setPage(1);
  };

  const updateTypeFilter = (value: string) => {
    setTypeFilter(value);
    setPage(1);
  };

  const updatePriorityFilter = (value: string) => {
    setPriorityFilter(value);
    setPage(1);
  };

  const filtered = missions.filter((m) => {
    if (statusFilter && m.status_id !== statusFilter) return false;
    if (typeFilter && m.type_id !== typeFilter) return false;
    if (priorityFilter && m.priority !== priorityFilter) return false;
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      m.mission_number.toLowerCase().includes(q) ||
      (m.mission_type_name?.toLowerCase().includes(q) ?? false) ||
      (m.supervisor_name?.toLowerCase().includes(q) ?? false) ||
      (m.subscriber_number?.toLowerCase().includes(q) ?? false)
    );
  });

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const paginated = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const rangeStart = filtered.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(currentPage * PAGE_SIZE, filtered.length);

  const openDetail = (mission: MissionWithLabels) => {
    setDetailMission(mission);
  };

  const resetFilters = () => {
    setSearch('');
    setStatusFilter('');
    setTypeFilter('');
    setPriorityFilter('');
    setPage(1);
  };

  const openCreate = () => {
    setEditing(null);
    setShowForm(true);
  };

  const openEdit = (mission: MissionWithLabels) => {
    setEditing(mission);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditing(null);
  };

  const handleSubmit = async (payload: CreateMissionPayload, assignments: AgentAssignmentPayload[]) => {
    if (editing) {
      await updateMission(editing.id, payload, assignments);
    } else {
      await createMission(payload, assignments);
    }
    closeForm();
  };

  const handleConfirmDelete = () => {
    if (!missionToDelete) return;
    deleteMission(missionToDelete.id)
      .catch(() => undefined)
      .finally(() => setMissionToDelete(null));
  };

  const handleStatusChange = (mission: MissionWithLabels, statusId: string) => {
    if (statusId === mission.status_id) return;
    updateMissionStatus(mission.id, statusId).catch(() => undefined);
  };

  const handleGenerateReport = (mission: MissionWithLabels) => {
    setGeneratingId(mission.id);
    generateMissionReport(mission.id)
      .then(() =>
        setFeedback({
          type: 'success',
          message: 'Le rapport de mission a été généré et téléchargé.',
        })
      )
      .catch((error) =>
        setFeedback({
          type: 'error',
          message:
            error instanceof Error && error.message
              ? error.message
              : 'Impossible de générer le rapport de mission.',
        })
      )
      .finally(() => setGeneratingId(null));
  };

  const agentCountFor = (missionId: string) => agents.filter((a) => a.mission_id === missionId).length;

  return (
    <div className="space-y-4">
      {feedback && (
        <FeedbackToast
          feedback={feedback}
          onClose={() => setFeedback(null)}
        />
      )}

      {error && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-danger/20 bg-danger/10 px-4 py-3 text-sm text-danger">
          <span>{error.message}</span>
          <button
            onClick={clearError}
            className="rounded-lg p-1 transition-colors hover:bg-danger/10"
            title="Fermer"
          >
            <FiX className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="space-y-3">
        <div className="flex items-center justify-between gap-4">
          <div className="w-full max-w-sm">
            <Input
              leftIcon={FiSearch} className="h-9"
              placeholder="Rechercher une mission..."
              value={search}
              onChange={(e) => updateSearch(e.target.value)}
            />
          </div>
          {canCreate && (
            <Button variant="primary" size="sm" onClick={openCreate} className="shrink-0">
              <FiPlus className="h-4 w-4" />
              Nouvelle mission
            </Button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="w-full sm:w-52">
            <select
              value={typeFilter}
              onChange={(e) => updateTypeFilter(e.target.value)}
              className="input-base h-9 text-sm"
            >
              <option value="">Tous les types</option>
              {missionTypes.map((type) => (
                <option key={type.id} value={type.id}>
                  {type.name}
                </option>
              ))}
            </select>
          </div>
          <div className="w-full sm:w-52">
            <select
              value={statusFilter}
              onChange={(e) => updateStatusFilter(e.target.value)}
              className="input-base h-9 text-sm"
            >
              <option value="">Tous les statuts</option>
              {missionStatuses.map((status) => (
                <option key={status.id} value={status.id}>
                  {status.name}
                </option>
              ))}
            </select>
          </div>
          <div className="w-full sm:w-44">
            <select
              value={priorityFilter}
              onChange={(e) => updatePriorityFilter(e.target.value)}
              className="input-base h-9 text-sm"
            >
              <option value="">Toutes les priorités</option>
              <option value="HAUTE">Haute</option>
              <option value="MOYENNE">Moyenne</option>
              <option value="BASSE">Basse</option>
            </select>
          </div>
          {hasActiveFilters && (
            <Button variant="ghost" size="sm" onClick={resetFilters}>
              <FiX className="h-4 w-4" />
              Réinitialiser
            </Button>
          )}
          <span className="ml-auto text-xs text-muted-foreground">
            {filtered.length} résultat{filtered.length > 1 ? 's' : ''}
          </span>
        </div>
      </div>

      {isLoading && (
        <div className="space-y-2">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="glass-card h-14 animate-pulse bg-muted/50" />
          ))}
        </div>
      )}

      {!isLoading && filtered.length === 0 && (
        <div className="glass-card flex flex-col items-center justify-center py-10 text-center">
          <FiClipboard className="h-10 w-10 text-muted-foreground/40 mb-3" />
          <p className="text-sm text-muted-foreground">Aucune mission trouvée</p>
        </div>
      )}

      {!isLoading && filtered.length > 0 && (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>N° Mission</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Statut</TableHead>
              <TableHead>Priorité</TableHead>
              <TableHead>Superviseur</TableHead>
              <TableHead>Abonné</TableHead>
              <TableHead>Planifiée</TableHead>
              <TableHead>Agents</TableHead>
              <TableHead className="w-24">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginated.map((mission) => {
              const priority = priorityConfig(mission.priority);
              const status = missionStatuses.find((s) => s.id === mission.status_id) ?? null;
              return (
                <TableRow key={mission.id}>
                  <TableCell className="font-mono text-xs font-medium">{mission.mission_number}</TableCell>
                  <TableCell className="text-xs">{mission.mission_type_name ?? '—'}</TableCell>
                  <TableCell>
                    <select
                      value={mission.status_id}
                      onChange={(e) => handleStatusChange(mission, e.target.value)}
                      disabled={!canEdit}
                      className={`inline-block rounded-full px-2 py-1 text-[10px] font-bold uppercase tracking-wider ${statusClassName(status?.code)} disabled:opacity-50`}
                    >
                      {missionStatuses.map((status) => (
                        <option key={status.id} value={status.id} className="bg-card text-foreground">
                          {status.name}
                        </option>
                      ))}
                    </select>
                  </TableCell>
                  <TableCell>
                    <span className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${priority.className}`}>
                      {priority.label}
                    </span>
                  </TableCell>
                  <TableCell className="text-xs">{mission.supervisor_name ?? '—'}</TableCell>
                  <TableCell className="font-mono text-xs">{mission.subscriber_number ?? '—'}</TableCell>
                  <TableCell className="text-xs">
                    {mission.scheduled_date
                      ? `${formatDate(mission.scheduled_date)}${mission.scheduled_time ? ` · ${mission.scheduled_time}` : ''}`
                      : '—'}
                  </TableCell>
                  <TableCell>
                    <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                      <FiUsers className="h-3.5 w-3.5" />
                      {agentCountFor(mission.id)}
                    </span>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <button
                        onClick={() => openDetail(mission)}
                        className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                        title="Voir les détails"
                      >
                        <FiEye className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => handleGenerateReport(mission)}
                        disabled={generatingId === mission.id}
                        className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50"
                        title="Générer le rapport PDF"
                      >
                        <FiFileText className="h-3.5 w-3.5" />
                      </button>
                      {canEdit && (
                        <button
                          onClick={() => openEdit(mission)}
                          className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                          title="Modifier"
                        >
                          <FiEdit2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                      {canDelete && (
                        <button
                          onClick={() => setMissionToDelete(mission)}
                          className="p-1.5 rounded-lg hover:bg-status-urgent-bg text-muted-foreground hover:text-status-urgent-fg transition-colors"
                          title="Supprimer"
                        >
                          <FiTrash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      )}

      {!isLoading && filtered.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground">
            Affichage de {rangeStart}–{rangeEnd} sur {filtered.length} mission{filtered.length > 1 ? 's' : ''}
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage <= 1}
              onClick={() => setPage(currentPage - 1)}
            >
              <FiChevronLeft className="h-4 w-4" />
              Précédent
            </Button>
            <span className="text-xs text-muted-foreground">
              Page {currentPage} / {pageCount}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage >= pageCount}
              onClick={() => setPage(currentPage + 1)}
            >
              Suivant
              <FiChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {showForm && (
        <MissionForm
          editing={editing}
          missionTypes={missionTypes}
          missionStatuses={missionStatuses}
          staff={staff}
          existingAgents={editing ? agents.filter((a) => a.mission_id === editing.id) : []}
          onSubmit={handleSubmit}
          onCancel={closeForm}
        />
      )}

      {missionToDelete && (
        <MissionDeleteDialog
          mission={missionToDelete}
          onConfirm={handleConfirmDelete}
          onCancel={() => setMissionToDelete(null)}
        />
      )}

      {detailMission && (
        <MissionDetailModal
          mission={detailMission}
          agents={agents.filter((a) => a.mission_id === detailMission.id)}
          histories={histories.filter((h) => h.mission_id === detailMission.id)}
          onEdit={() => {
            setDetailMission(null);
            openEdit(detailMission);
          }}
          onDelete={() => {
            setDetailMission(null);
            setMissionToDelete(detailMission);
          }}
          onGenerateReport={() => handleGenerateReport(detailMission)}
          isGeneratingReport={generatingId === detailMission.id}
          onClose={() => setDetailMission(null)}
        />
      )}
    </div>
  );
}