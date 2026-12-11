'use client';

import * as React from 'react';
import { FiSearch, FiCopy } from 'react-icons/fi';
import { Input } from '@/components/ui/input';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { useMetersStore } from '../../store/meters.store';
import { formatDate } from '@/lib/utils/format';

const validationStatusConfig = {
  PENDING: { label: 'En attente', className: 'bg-status-active-bg text-status-active-fg' },
  VALIDATED: { label: 'Validé', className: 'bg-status-success-bg text-status-success-fg' },
  REJECTED: { label: 'Rejeté', className: 'bg-status-urgent-bg text-status-urgent-fg' },
} as const;

export function MeterChangesTable() {
  const changes = useMetersStore((s) => s.changes);
  const isLoading = useMetersStore((s) => s.isLoading);
  const fetchChanges = useMetersStore((s) => s.fetchChanges);

  const [search, setSearch] = React.useState('');

  React.useEffect(() => {
    if (changes.length === 0) fetchChanges();
  }, [changes.length, fetchChanges]);

  const filtered = changes.filter((c) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      (c.new_meter_number?.toLowerCase().includes(q) ?? false) ||
      (c.old_meter_number?.toLowerCase().includes(q) ?? false) ||
      (c.reason?.toLowerCase().includes(q) ?? false)
    );
  });

  return (
    <div className="space-y-4">
      <div className="w-full max-w-sm">
        <Input
          leftIcon={FiSearch} className="h-9"
          placeholder="Rechercher un changement..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {isLoading && (
        <div className="space-y-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="glass-card h-14 animate-pulse bg-muted/50" />
          ))}
        </div>
      )}

      {!isLoading && filtered.length === 0 && (
        <div className="glass-card flex flex-col items-center justify-center py-10 text-center">
          <FiCopy className="h-10 w-10 text-muted-foreground/40 mb-3" />
          <p className="text-sm text-muted-foreground">Aucun changement trouvé</p>
        </div>
      )}

      {!isLoading && filtered.length > 0 && (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Ancien compteur</TableHead>
              <TableHead>Nouveau compteur</TableHead>
              <TableHead>Raison</TableHead>
              <TableHead>Ancien index</TableHead>
              <TableHead>Nouvel index</TableHead>
              <TableHead>Statut</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((change) => {
              const status =
                validationStatusConfig[change.validation_status] ??
                validationStatusConfig.PENDING;
              return (
                <TableRow key={change.id}>
                  <TableCell className="text-xs">
                    {formatDate(change.change_date)}
                  </TableCell>
                  <TableCell className="font-mono text-xs">{change.old_meter_number ?? '—'}</TableCell>
                  <TableCell className="font-mono text-xs font-medium">{change.new_meter_number ?? '—'}</TableCell>
                  <TableCell className="text-xs truncate max-w-[180px]">{change.reason ?? '—'}</TableCell>
                  <TableCell className="font-mono text-xs">{change.old_index?.toLocaleString('fr-FR') ?? '—'}</TableCell>
                  <TableCell className="font-mono text-xs">{change.new_index.toLocaleString('fr-FR')}</TableCell>
                  <TableCell>
                    <span className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${status.className}`}>
                      {status.label}
                    </span>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      )}
    </div>
  );
}