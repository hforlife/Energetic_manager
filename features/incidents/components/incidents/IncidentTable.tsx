'use client';

import * as React from 'react';
import { FiPlus, FiSearch, FiAlertTriangle, FiAlertCircle, FiEdit2, FiTrash2, FiX, FiFileText } from 'react-icons/fi';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { useIncidentsStore } from '../../store/incidents.store';
import { useNotificationsStore } from '../../../notifications/store/notifications.store';
import { useAuthStore, hasModulePermission } from '@/features/auth/store/auth.store';
import { IncidentForm } from './IncidentForm';
import { IncidentDeleteDialog } from './IncidentDeleteDialog';
import { statusClassName, priorityConfig } from '../incidentConfig';
import type { IncidentWithLabels, CreateIncidentPayload } from '../../types/index';
import { formatDate } from '@/lib/utils/format';

export function IncidentTable() {
  const currentUser = useAuthStore((s) => s.currentUser);
  const incidents = useIncidentsStore((s) => s.incidents);
  const incidentTypes = useIncidentsStore((s) => s.incidentTypes);
  const incidentStatuses = useIncidentsStore((s) => s.incidentStatuses);
  const isLoading = useIncidentsStore((s) => s.isLoading);
  const error = useIncidentsStore((s) => s.error);
  const clearError = useIncidentsStore((s) => s.clearError);

  const fetchIncidents = useIncidentsStore((s) => s.fetchIncidents);
  const fetchIncidentTypes = useIncidentsStore((s) => s.fetchIncidentTypes);
  const fetchIncidentStatuses = useIncidentsStore((s) => s.fetchIncidentStatuses);
  const createIncident = useIncidentsStore((s) => s.createIncident);
  const updateIncident = useIncidentsStore((s) => s.updateIncident);
  const deleteIncident = useIncidentsStore((s) => s.deleteIncident);
  const updateIncidentStatus = useIncidentsStore((s) => s.updateIncidentStatus);
  const generateIncidentReport = useIncidentsStore((s) => s.generateIncidentReport);

  const canCreate = hasModulePermission(currentUser, 'incidents', 'create');
  const canEdit = hasModulePermission(currentUser, 'incidents', 'edit');
  const canDelete = hasModulePermission(currentUser, 'incidents', 'delete');

  const [search, setSearch] = React.useState('');
  const [showForm, setShowForm] = React.useState(false);
  const [editing, setEditing] = React.useState<IncidentWithLabels | null>(null);
  const [incidentToDelete, setIncidentToDelete] = React.useState<IncidentWithLabels | null>(null);
  const [generatingId, setGeneratingId] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (incidents.length === 0) fetchIncidents();
    if (incidentTypes.length === 0) fetchIncidentTypes();
    if (incidentStatuses.length === 0) fetchIncidentStatuses();
  }, [
    incidents.length,
    incidentTypes.length,
    incidentStatuses.length,
    fetchIncidents,
    fetchIncidentTypes,
    fetchIncidentStatuses,
  ]);

  const filtered = incidents.filter((i) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      i.incident_number.toLowerCase().includes(q) ||
      (i.description?.toLowerCase().includes(q) ?? false) ||
      (i.type_name?.toLowerCase().includes(q) ?? false)
    );
  });

  const openCreate = () => {
    setEditing(null);
    setShowForm(true);
  };

  const openEdit = (incident: IncidentWithLabels) => {
    setEditing(incident);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditing(null);
  };

  const refreshAdminNotifications = () => {
    void useNotificationsStore.getState().fetchNotifications();
  };

  const handleSubmit = async (payload: CreateIncidentPayload) => {
    if (editing) {
      await updateIncident(editing.id, payload);
    } else {
      await createIncident(payload);
      refreshAdminNotifications();
    }
    closeForm();
  };

  const handleConfirmDelete = async () => {
    if (!incidentToDelete) return;
    try {
      await deleteIncident(incidentToDelete.id);
    } catch {
      // L'erreur est exposée via le store.
    } finally {
      setIncidentToDelete(null);
    }
  };

  const handleStatusChange = async (incident: IncidentWithLabels, statusId: string) => {
    if (statusId === incident.status_id) return;
    try {
      await updateIncidentStatus(incident.id, statusId);
    } catch {
      // L'erreur est exposée via le store.
    }
  };

  const handleGenerateReport = (incident: IncidentWithLabels) => {
    setGeneratingId(incident.id);
    generateIncidentReport(incident.id)
      .catch(() => undefined)
      .finally(() => setGeneratingId(null));
  };

  return (
    <div className="space-y-4">
      {error && (
        <div className="flex items-start gap-2 rounded-lg bg-status-urgent-bg px-3 py-2 text-sm text-status-urgent-fg">
          <FiAlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span className="flex-1">{error}</span>
          <button
            type="button"
            onClick={clearError}
            className="rounded p-0.5 transition-colors hover:bg-status-urgent-fg/10"
            aria-label="Fermer"
          >
            <FiX className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="flex items-center justify-between gap-4">
        <div className="w-full max-w-sm">
          <Input
            leftIcon={FiSearch} className="h-9"
            placeholder="Rechercher un incident..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        {canCreate && (
          <Button variant="primary" size="sm" onClick={openCreate} className="shrink-0">
            <FiPlus className="h-4 w-4" />
            Signaler un incident
          </Button>
        )}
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
          <FiAlertTriangle className="h-10 w-10 text-muted-foreground/40 mb-3" />
          <p className="text-sm text-muted-foreground">Aucun incident signalé</p>
        </div>
      )}

      {!isLoading && filtered.length > 0 && (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>N° Incident</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Abonné</TableHead>
              <TableHead>Priorité</TableHead>
              <TableHead>Statut</TableHead>
              <TableHead>Signalé le</TableHead>
              <TableHead className="w-20">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((incident) => {
              const priority = priorityConfig(incident.priority);
              const status = incidentStatuses.find((s) => s.id === incident.status_id) ?? null;
              return (
                <TableRow key={incident.id}>
                  <TableCell className="font-mono text-xs font-medium">{incident.incident_number}</TableCell>
                  <TableCell className="text-xs">{incident.type_name ?? '—'}</TableCell>
                  <TableCell className="max-w-[240px] truncate text-xs" title={incident.description ?? ''}>
                    {incident.description ?? '—'}
                  </TableCell>
                  <TableCell className="font-mono text-xs">{incident.subscriber_number ?? '—'}</TableCell>
                  <TableCell>
                    <span className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${priority.className}`}>
                      {priority.label}
                    </span>
                  </TableCell>
                  <TableCell>
                    <select
                      value={incident.status_id}
                      onChange={(e) => handleStatusChange(incident, e.target.value)}
                      disabled={!canEdit}
                      className={`inline-block rounded-full px-2 py-1 text-[10px] font-bold uppercase tracking-wider ${statusClassName(status?.code)} disabled:opacity-50`}
                    >
                      {incidentStatuses.map((status) => (
                        <option key={status.id} value={status.id} className="bg-card text-foreground">
                          {status.name}
                        </option>
                      ))}
                    </select>
                  </TableCell>
                  <TableCell className="text-xs">
                    {incident.reported_at ? formatDate(incident.reported_at) : '—'}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <button
                        onClick={() => handleGenerateReport(incident)}
                        disabled={generatingId === incident.id}
                        className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50"
                        title="Générer le rapport PDF"
                      >
                        <FiFileText className="h-3.5 w-3.5" />
                      </button>
                      {canEdit && (
                        <button
                          onClick={() => openEdit(incident)}
                          className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50"
                          title="Modifier"
                        >
                          <FiEdit2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                      {canDelete && (
                        <button
                          onClick={() => setIncidentToDelete(incident)}
                          className="p-1.5 rounded-lg hover:bg-status-urgent-bg text-muted-foreground hover:text-status-urgent-fg transition-colors disabled:opacity-50"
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

      {showForm && (
        <IncidentForm
          editing={editing}
          incidentTypes={incidentTypes}
          incidentStatuses={incidentStatuses}
          onSubmit={handleSubmit}
          onCancel={closeForm}
        />
      )}

      {incidentToDelete && (
        <IncidentDeleteDialog
          incident={incidentToDelete}
          onConfirm={handleConfirmDelete}
          onCancel={() => setIncidentToDelete(null)}
        />
      )}
    </div>
  );
}