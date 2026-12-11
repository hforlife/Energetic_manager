'use client';

import * as React from 'react';
import { FiCheckSquare } from 'react-icons/fi';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { useInspectionsStore } from '../../store/inspections.store';
import { resultClassName } from '../inspectionConfig';

export function InspectionResultsTable() {
  const inspectionResults = useInspectionsStore((s) => s.inspectionResults);
  const isLoading = useInspectionsStore((s) => s.isLoading);
  const fetchInspectionResults = useInspectionsStore((s) => s.fetchInspectionResults);

  React.useEffect(() => {
    if (inspectionResults.length === 0) fetchInspectionResults();
  }, [inspectionResults.length, fetchInspectionResults]);

  if (isLoading) {
    return (
      <div className="space-y-2">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="glass-card h-14 animate-pulse bg-muted/50" />
        ))}
      </div>
    );
  }

  if (inspectionResults.length === 0) {
    return (
      <div className="glass-card flex flex-col items-center justify-center py-10 text-center">
        <FiCheckSquare className="h-10 w-10 text-muted-foreground/40 mb-3" />
        <p className="text-sm text-muted-foreground">Aucun résultat d&apos;inspection</p>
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
        {inspectionResults.map((result) => (
          <TableRow key={result.id}>
            <TableCell className="font-mono text-xs font-medium">{result.code}</TableCell>
            <TableCell>
              <span className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${resultClassName(result.code)}`}>
                {result.name}
              </span>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}