'use client';

import * as React from 'react';
import { FiSearch, FiBookOpen } from 'react-icons/fi';
import { Input } from '@/components/ui/input';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { useMetersStore } from '../../store/meters.store';
import { formatDate } from '@/lib/utils/format';

const sourceConfig = {
  MANUEL: { label: 'Manuel', className: 'bg-muted text-muted-foreground' },
  TÉLÉRELEVÉ: { label: 'Télé-relevé', className: 'bg-status-active-bg text-status-active-fg' },
} as const;

export function MeterReadingsTable() {
  const readings = useMetersStore((s) => s.readings);
  const isLoading = useMetersStore((s) => s.isLoading);
  const fetchReadings = useMetersStore((s) => s.fetchReadings);

  const [search, setSearch] = React.useState('');

  React.useEffect(() => {
    if (readings.length === 0) fetchReadings();
  }, [readings.length, fetchReadings]);

  const filtered = readings.filter((r) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      (r.meter_number?.toLowerCase().includes(q) ?? false) ||
      (r.subscriber_number?.toLowerCase().includes(q) ?? false) ||
      r.reading_index.toString().includes(q)
    );
  });

  return (
    <div className="space-y-4">
      <div className="w-full max-w-sm">
        <Input
          leftIcon={FiSearch} className="h-9"
          placeholder="Rechercher un relevé..."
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
          <FiBookOpen className="h-10 w-10 text-muted-foreground/40 mb-3" />
          <p className="text-sm text-muted-foreground">Aucun relevé trouvé</p>
        </div>
      )}

      {!isLoading && filtered.length > 0 && (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Compteur</TableHead>
              <TableHead>Abonné</TableHead>
              <TableHead>Index</TableHead>
              <TableHead>Source</TableHead>
              <TableHead>Observation</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((reading) => {
              const source = sourceConfig[reading.source as keyof typeof sourceConfig] ?? {
                label: reading.source,
                className: 'bg-muted text-muted-foreground',
              };
              return (
                <TableRow key={reading.id}>
                  <TableCell className="text-xs">
                    {formatDate(reading.reading_date)}
                  </TableCell>
                  <TableCell className="font-mono text-xs font-medium">{reading.meter_number ?? '—'}</TableCell>
                  <TableCell className="text-xs">{reading.subscriber_number ?? '—'}</TableCell>
                  <TableCell className="font-mono text-xs">{reading.reading_index.toLocaleString('fr-FR')}</TableCell>
                  <TableCell>
                    <span className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${source.className}`}>
                      {source.label}
                    </span>
                  </TableCell>
                  <TableCell className="text-xs truncate max-w-[200px]">{reading.observation ?? '—'}</TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      )}
    </div>
  );
}