'use client';

import * as React from 'react';
import { FiCheckCircle } from 'react-icons/fi';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { useComplaintsStore } from '../../store/complaints.store';
import { statusClassName } from '../complaintConfig';

export function ComplaintStatusesTable() {
  const complaintStatuses = useComplaintsStore((s) => s.complaintStatuses);
  const isLoading = useComplaintsStore((s) => s.isLoading);
  const fetchComplaintStatuses = useComplaintsStore((s) => s.fetchComplaintStatuses);

  React.useEffect(() => {
    if (complaintStatuses.length === 0) fetchComplaintStatuses();
  }, [complaintStatuses.length, fetchComplaintStatuses]);

  if (isLoading) {
    return (
      <div className="space-y-2">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="glass-card h-14 animate-pulse bg-muted/50" />
        ))}
      </div>
    );
  }

  if (complaintStatuses.length === 0) {
    return (
      <div className="glass-card flex flex-col items-center justify-center py-10 text-center">
        <FiCheckCircle className="h-10 w-10 text-muted-foreground/40 mb-3" />
        <p className="text-sm text-muted-foreground">Aucun statut de réclamation</p>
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
        {complaintStatuses.map((status) => (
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