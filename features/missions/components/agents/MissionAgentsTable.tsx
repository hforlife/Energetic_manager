'use client';

import * as React from 'react';
import { FiSearch, FiUsers } from 'react-icons/fi';
import { Input } from '@/components/ui/input';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { useMissionsStore } from '../../store/missions.store';
import { assignmentRoleLabel } from '../missionConfig';
import { formatDate } from '@/lib/utils/format';

export function MissionAgentsTable() {
  const agents = useMissionsStore((s) => s.agents);
  const isLoading = useMissionsStore((s) => s.isLoading);
  const fetchAgents = useMissionsStore((s) => s.fetchAgents);

  const [search, setSearch] = React.useState('');

  React.useEffect(() => {
    if (agents.length === 0) fetchAgents();
  }, [agents.length, fetchAgents]);

  const filtered = agents.filter((a) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      (a.mission_number?.toLowerCase().includes(q) ?? false) ||
      (a.user_name?.toLowerCase().includes(q) ?? false) ||
      (a.assignment_role?.toLowerCase().includes(q) ?? false)
    );
  });

  return (
    <div className="space-y-4">
      <div className="w-full max-w-sm">
        <Input
          leftIcon={FiSearch} className="h-9"
          placeholder="Rechercher une affectation..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {isLoading && (
        <div className="space-y-2">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="glass-card h-14 animate-pulse bg-muted/50" />
          ))}
        </div>
      )}

      {!isLoading && filtered.length === 0 && (
        <div className="glass-card flex flex-col items-center justify-center py-10 text-center">
          <FiUsers className="h-10 w-10 text-muted-foreground/40 mb-3" />
          <p className="text-sm text-muted-foreground">Aucune affectation trouvée</p>
        </div>
      )}

      {!isLoading && filtered.length > 0 && (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Mission</TableHead>
              <TableHead>Agent</TableHead>
              <TableHead>Rôle</TableHead>
              <TableHead>Affecté le</TableHead>
              <TableHead>Terminé le</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((agent) => (
              <TableRow key={agent.id}>
                <TableCell className="font-mono text-xs font-medium">{agent.mission_number ?? '—'}</TableCell>
                <TableCell className="text-xs">{agent.user_name ?? '—'}</TableCell>
                <TableCell>
                  <span className="inline-block rounded-full bg-muted px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    {assignmentRoleLabel(agent.assignment_role)}
                  </span>
                </TableCell>
                <TableCell className="text-xs">
                  {agent.assigned_at ? formatDate(agent.assigned_at) : '—'}
                </TableCell>
                <TableCell className="text-xs">
                  {agent.completed_at ? formatDate(agent.completed_at) : '—'}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}