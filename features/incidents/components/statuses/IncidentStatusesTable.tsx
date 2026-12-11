'use client';

import * as React from 'react';
import { FiCheckCircle } from 'react-icons/fi';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { useIncidentsStore } from '../../store/incidents.store';
import { statusClassName } from '../incidentConfig';

export function IncidentStatusesTable() {
  const incidentStatuses = useIncidentsStore((s) => s.incidentStatuses);
  const isLoading = useIncidentsStore((s) => s.isLoading);
  const fetchIncidentStatuses = useIncidentsStore((s) => s.fetchIncidentStatuses);

  React.useEffect(() => {
    if (incidentStatuses.length === 0) fetchIncidentStatuses();
  }, [incidentStatuses.length, fetchIncidentStatuses]);

  if (isLoading) {
    return (
      <div className="space-y-2">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="glass-card h-14 animate-pulse bg-muted/50" />
        ))}
      </div>
    );
  }

  if (incidentStatuses.length === 0) {
    return (
      <div className="glass-card flex flex-col items-center justify-center py-10 text-center">
        <FiCheckCircle className="h-10 w-10 text-muted-foreground/40 mb-3" />
        <p className="text-sm text-muted-foreground">Aucun statut d&apos;incident</p>
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Code</TableHead>
          <TableHead>Libellé</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {incidentStatuses.map((status) => (
          <TableRow key={status.id}>
            <TableCell className="font-mono text-xs font-medium">{status.code}</TableCell>
            <TableCell>
              <span className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${statusClassName(status.code)}`}>
                {status.name}
              </span>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}