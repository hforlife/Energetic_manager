'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AddressCascadePicker, type AddressPickerHandle } from '@/features/localisation/components/AddressCascadePicker';
import { SubscriberSelect } from '@/features/subscribers/components/SubscriberSelect';
import type {
  MissionWithLabels,
  CreateMissionPayload,
  AgentAssignmentPayload,
  MissionPriority,
} from '../../types/index';
import type { MissionType } from '../../types/mission-type.types';
import type { MissionStatus } from '../../types/mission-status.types';
import type { StaffMember } from '../../types/staff.types';
import type { AgentWithLabels } from '../../types/mission-agent.types';
import { useMissionsStore } from '../../store/missions.store';

interface MissionFormProps {
  editing: MissionWithLabels | null;
  missionTypes: MissionType[];
  missionStatuses: MissionStatus[];
  staff: StaffMember[];
  existingAgents: AgentWithLabels[];
  onSubmit: (payload: CreateMissionPayload, assignments: AgentAssignmentPayload[]) => Promise<void>;
  onCancel: () => void;
}

const roleOptions = ['TECHNICIEN', 'AGENT', 'CHAUFFEUR', 'GARDE'];

function roleDefault(agent?: AgentWithLabels): string {
  return agent?.assignment_role ?? 'TECHNICIEN';
}

export function MissionForm({
  editing,
  missionTypes,
  missionStatuses,
  staff,
  existingAgents,
  onSubmit,
  onCancel,
}: MissionFormProps) {
  const fetchNextMissionNumber = useMissionsStore((s) => s.fetchNextMissionNumber);
  const isLoadingCode = useMissionsStore((s) => s.isLoadingCode);
  const [form, setForm] = React.useState(() => {
    const defaultStatus =
      (editing?.status_id ?? '') ||
      missionStatuses.find((s) => s.code === 'PLANIFIEE')?.id ||
      missionStatuses[0]?.id ||
      '';
    return {
      type_id: editing?.type_id ?? '',
      status_id: defaultStatus,
      mission_number: editing?.mission_number ?? '',
      priority: (editing?.priority ?? '') as MissionPriority | '',
      scheduled_date: editing?.scheduled_date ?? '',
      scheduled_time: editing?.scheduled_time ?? '',
      objective: editing?.objective ?? '',
      description: editing?.description ?? '',
      supervisor_id: editing?.supervisor_id ?? '',
      subscriber_id: editing?.subscriber_id ?? '',
    };
  });
  const [selectedAgents, setSelectedAgents] = React.useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    for (const agent of existingAgents) {
      initial[agent.user_id] = roleDefault(agent);
    }
    return initial;
  });
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [submitError, setSubmitError] = React.useState<string | null>(null);
  const addressRef = React.useRef<AddressPickerHandle>(null);

  React.useEffect(() => {
    if (editing) return;
    let active = true;
    fetchNextMissionNumber()
      .then((code) => {
        if (active) setForm((f) => ({ ...f, mission_number: code }));
      })
      .catch(() => undefined);
    return () => { active = false; };
  }, [editing, fetchNextMissionNumber]);

  const toggleAgent = (userId: string) => {
    setSelectedAgents((prev) => {
      const next = { ...prev };
      if (next[userId]) delete next[userId];
      else next[userId] = 'TECHNICIEN';
      return next;
    });
  };

  const setAgentRole = (userId: string, role: string) => {
    setSelectedAgents((prev) => ({ ...prev, [userId]: role }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setIsSubmitting(true);
    try {
      const addressId = await addressRef.current?.resolve();
      const payload: CreateMissionPayload = {
        mission_number: form.mission_number || undefined,
        type_id: form.type_id,
        status_id: form.status_id,
        supervisor_id: form.supervisor_id || null,
        subscriber_id: form.subscriber_id || null,
        priority: form.priority || null,
        scheduled_date: form.scheduled_date || null,
        scheduled_time: form.scheduled_time || null,
        objective: form.objective || null,
        description: form.description || null,
        address_id: addressId || null,
      };
      const assignments: AgentAssignmentPayload[] = Object.entries(selectedAgents).map(
        ([user_id, assignment_role]) => ({ user_id, assignment_role })
      );
      await onSubmit(payload, assignments);
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'Une erreur est survenue');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="glass-modal w-full max-w-2xl max-h-[90vh] overflow-y-auto space-y-5 p-5">
        <h3 className="text-lg font-semibold text-foreground">
          {editing ? `Modifier la mission ${editing.mission_number}` : 'Nouvelle mission'}
        </h3>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Numéro de mission</label>
              <Input
                value={editing?.mission_number ?? (isLoadingCode ? 'Génération...' : form.mission_number)}
                readOnly
                disabled
                placeholder="Auto-généré par le système"
                className="font-mono"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Type de mission</label>
              <select
                value={form.type_id}
                onChange={(e) => setForm((f) => ({ ...f, type_id: e.target.value }))}
                className="input-base"
                required
              >
                <option value="">Sélectionner...</option>
                {missionTypes.map((type) => (
                  <option key={type.id} value={type.id}>
                    {type.name} ({type.code})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Statut</label>
              <select
                value={form.status_id}
                onChange={(e) => setForm((f) => ({ ...f, status_id: e.target.value }))}
                className="input-base"
                required
              >
                <option value="">Sélectionner...</option>
                {missionStatuses.map((status) => (
                  <option key={status.id} value={status.id}>
                    {status.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Priorité</label>
              <select
                value={form.priority}
                onChange={(e) => setForm((f) => ({ ...f, priority: e.target.value as MissionPriority }))}
                className="input-base"
              >
                <option value="">Sélectionner...</option>
                <option value="HAUTE">Haute</option>
                <option value="MOYENNE">Moyenne</option>
                <option value="BASSE">Basse</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Abonné concerné</label>
              <SubscriberSelect
                value={form.subscriber_id}
                onValueChange={(v) => setForm((f) => ({ ...f, subscriber_id: v }))}
                selectedLabel={editing?.subscriber_number || undefined}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Date prévue</label>
              <Input
                type="date"
                value={form.scheduled_date}
                onChange={(e) => setForm((f) => ({ ...f, scheduled_date: e.target.value }))}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Heure prévue</label>
              <Input
                type="time"
                value={form.scheduled_time}
                onChange={(e) => setForm((f) => ({ ...f, scheduled_time: e.target.value }))}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">Objectif</label>
            <Input
              placeholder="Ex : Relevé mensuel du compteur de l'abonné..."
              value={form.objective}
              onChange={(e) => setForm((f) => ({ ...f, objective: e.target.value }))}
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">Description</label>
            <textarea
              className="input-base min-h-[84px] w-full"
              placeholder="Détails et consignes de la mission"
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">Superviseur responsable</label>
            <select
              value={form.supervisor_id}
              onChange={(e) => setForm((f) => ({ ...f, supervisor_id: e.target.value }))}
              className="input-base"
            >
              <option value="">Aucun</option>
              {staff.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.first_name} {member.last_name} — {member.role}
                </option>
              ))}
            </select>
          </div>

          <AddressCascadePicker
            ref={addressRef}
            defaultExistingId={editing?.address_id ?? null}
          />

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">Agents affectés</label>
            <div className="max-h-48 space-y-1.5 overflow-y-auto rounded-xl border border-border-custom p-3">
              {staff.map((member) => {
                const isSelected = Boolean(selectedAgents[member.id]);
                return (
                  <div key={member.id} className="flex items-center justify-between gap-3">
                    <label className="flex flex-1 cursor-pointer items-center gap-2 text-sm text-foreground">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleAgent(member.id)}
                        className="h-4 w-4 rounded accent-secondary"
                      />
                      <span>
                        {member.first_name} {member.last_name}
                      </span>
                      <span className="text-xs text-muted-foreground">({member.role})</span>
                    </label>
                    <select
                      value={selectedAgents[member.id] ?? 'TECHNICIEN'}
                      disabled={!isSelected}
                      onChange={(e) => setAgentRole(member.id, e.target.value)}
                      className="input-base h-8 w-auto text-xs disabled:opacity-40"
                    >
                      {roleOptions.map((role) => (
                        <option key={role} value={role}>
                          {role}
                        </option>
                      ))}
                    </select>
                  </div>
                );
              })}
            </div>
          </div>

          {submitError && (
            <div className="rounded-xl border border-danger/20 bg-danger/10 p-3 text-sm text-danger">
              {submitError}
            </div>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={onCancel}>
              Annuler
            </Button>
            <Button type="submit" variant="primary" isLoading={isSubmitting}>
              {editing ? 'Mettre à jour' : 'Programmer la mission'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}