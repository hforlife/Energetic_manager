'use client';

import * as React from 'react';
import { FiBookOpen, FiSearch, FiUser, FiX } from 'react-icons/fi';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell, TableFooter } from '@/components/ui/table';
import { useConsumptionStore } from '../store/consumption.store';
import { consumptionFilterRepository } from '../repositories';
import { customerTypeConfig } from './charts/aggregate';
import { periodLabel } from './charts/chartSetup';
import { useSettingsStore } from '@/features/settings/store/settings.store';
import {
  SETTING_KEYS,
  getSettingNumber,
} from '@/features/settings/types/setting.types';
import { formatCurrency } from '@/lib/utils/format';
import type { Region } from '@/features/localisation/types';

interface CustomerTypeBadgeProps {
  customer_type?: string;
}

function CustomerTypeBadge({ customer_type }: CustomerTypeBadgeProps) {
  return (
    <span className="inline-block rounded-full bg-muted px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
      {customerTypeConfig[customer_type ?? '']?.label ?? customer_type ?? '—'}
    </span>
  );
}

export function ConsumptionsTable() {
  const consumptions = useConsumptionStore((s) => s.consumptions);
  const isLoading = useConsumptionStore((s) => s.isLoading);
  const fetchConsumptions = useConsumptionStore((s) => s.fetchConsumptions);
  const publicSettings = useSettingsStore((s) => s.publicSettings);

  // Tarif unitaire de référence (paramètre système `consumption.default_price_per_kwh`).
  const unitPrice = getSettingNumber(
    publicSettings,
    SETTING_KEYS.DEFAULT_PRICE_PER_KWH,
    0
  );

  const [search, setSearch] = React.useState('');
  const [regionFilter, setRegionFilter] = React.useState('');
  const [startDate, setStartDate] = React.useState('');
  const [endDate, setEndDate] = React.useState('');
  const [subscriberFilter, setSubscriberFilter] = React.useState('');
  const [regions, setRegions] = React.useState<Region[]>([]);
  const [regionByMeterId, setRegionByMeterId] = React.useState<Record<string, string>>({});
  const [isLoadingRegions, setIsLoadingRegions] = React.useState(true);

  React.useEffect(() => {
    if (consumptions.length === 0) fetchConsumptions();
  }, [consumptions.length, fetchConsumptions]);

  React.useEffect(() => {
    let active = true;

    consumptionFilterRepository
      .loadRegionContext()
      .then((context) => {
        if (!active) return;
        setRegions(context.regions);
        setRegionByMeterId(context.regionIdByMeterId);
      })
      .catch(() => undefined)
      .finally(() => {
        if (active) setIsLoadingRegions(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const dateRangeError =
    startDate && endDate && startDate > endDate
      ? 'La date de début doit être antérieure ou égale à la date de fin.'
      : null;

  const hasActiveFilters = Boolean(
    search || regionFilter || startDate || endDate || subscriberFilter
  );

  const regionNameById = React.useMemo(
    () => new Map(regions.map((region) => [region.id, region.name])),
    [regions]
  );

  const subscriberQuery = subscriberFilter.trim().toLowerCase();

  const filtered = consumptions.filter((consumption) => {
    if (dateRangeError) return false;

    if (regionFilter && regionByMeterId[consumption.meter_id] !== regionFilter) {
      return false;
    }

    if (startDate && consumption.period_start < startDate) return false;
    if (endDate && consumption.period_end > endDate) return false;

    if (
      subscriberQuery &&
      !(consumption.subscriber_number?.toLowerCase().includes(subscriberQuery) ?? false)
    ) {
      return false;
    }

    if (!search) return true;

    const q = search.toLowerCase();
    return (
      (consumption.subscriber_number?.toLowerCase().includes(q) ?? false) ||
      (consumption.meter_number?.toLowerCase().includes(q) ?? false) ||
      (consumption.customer_type?.toLowerCase().includes(q) ?? false) ||
      consumption.period_start.includes(q) ||
      consumption.period_end.includes(q)
    );
  });

  const maxConsumption = filtered.reduce(
    (max, consumption) => Math.max(max, consumption.consumption_kwh),
    0
  );

  const totalConsumption = filtered.reduce(
    (total, consumption) => total + consumption.consumption_kwh,
    0
  );

  const resetFilters = () => {
    setSearch('');
    setRegionFilter('');
    setStartDate('');
    setEndDate('');
    setSubscriberFilter('');
  };

  const resultLabel = `${filtered.length} consommation${filtered.length === 1 ? '' : 's'} trouvée${
    filtered.length === 1 ? '' : 's'
  }`;

  return (
    <div className="space-y-4">
      <div className="glass-card space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="w-full max-w-sm">
            <Input
              leftIcon={FiSearch}
              className="h-9"
              placeholder="Rechercher par abonné, compteur ou type..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <span className="text-xs text-muted-foreground">
            {isLoading ? 'Chargement...' : resultLabel}
          </span>
        </div>

        <div className="flex flex-wrap items-end gap-3">
          <div className="w-full sm:w-52">
            <label
              htmlFor="consumption-region-filter"
              className="mb-1 block text-xs font-medium text-muted-foreground"
            >
              Région
            </label>
            <select
              id="consumption-region-filter"
              value={regionFilter}
              onChange={(e) => setRegionFilter(e.target.value)}
              disabled={isLoadingRegions}
              className="input-base h-9 text-sm"
            >
              <option value="">
                {isLoadingRegions ? 'Chargement des régions...' : 'Toutes les régions'}
              </option>
              {regions.map((region) => (
                <option key={region.id} value={region.id}>
                  {region.name}
                </option>
              ))}
            </select>
          </div>

          <div className="w-full sm:w-44">
            <label
              htmlFor="consumption-start-date"
              className="mb-1 block text-xs font-medium text-muted-foreground"
            >
              Date de début
            </label>
            <Input
              id="consumption-start-date"
              type="date"
              className="h-9"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>

          <div className="w-full sm:w-44">
            <label
              htmlFor="consumption-end-date"
              className="mb-1 block text-xs font-medium text-muted-foreground"
            >
              Date de fin
            </label>
            <Input
              id="consumption-end-date"
              type="date"
              className="h-9"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>

          <div className="w-full sm:w-48">
            <label
              htmlFor="consumption-subscriber-filter"
              className="mb-1 block text-xs font-medium text-muted-foreground"
            >
              Abonné (ABN)
            </label>
            <Input
              id="consumption-subscriber-filter"
              leftIcon={FiUser}
              className="h-9"
              placeholder="Ex: ABN-000001"
              value={subscriberFilter}
              onChange={(e) => setSubscriberFilter(e.target.value)}
            />
          </div>

          <Button
            variant="ghost"
            size="sm"
            onClick={resetFilters}
            disabled={!hasActiveFilters}
            className="mb-0.5"
          >
            <FiX className="h-4 w-4" />
            Réinitialiser
          </Button>
        </div>

        {dateRangeError && (
          <p className="text-xs text-status-urgent-fg">{dateRangeError}</p>
        )}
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
          <FiBookOpen className="mb-3 h-10 w-10 text-muted-foreground/40" />
          <p className="text-sm text-muted-foreground">
            {dateRangeError ? 'Corrigez la période sélectionnée' : 'Aucune consommation trouvée'}
          </p>
        </div>
      )}

      {!isLoading && filtered.length > 0 && (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Période</TableHead>
              <TableHead>Abonné</TableHead>
              <TableHead>Région</TableHead>
              <TableHead>Compteur</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Index préc.</TableHead>
              <TableHead>Index actuel</TableHead>
              <TableHead>Consommation</TableHead>
              <TableHead>Montant estimé</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((consumption) => {
              const ratio =
                maxConsumption > 0 ? consumption.consumption_kwh / maxConsumption : 0;
              const regionName =
                regionNameById.get(regionByMeterId[consumption.meter_id] ?? '') ?? '—';

              return (
                <TableRow key={consumption.id}>
                  <TableCell className="text-xs">
                    {periodLabel(consumption.period_start, consumption.period_end)}
                  </TableCell>
                  <TableCell className="font-mono text-xs font-medium">
                    {consumption.subscriber_number ?? '—'}
                  </TableCell>
                  <TableCell className="text-xs">{regionName}</TableCell>
                  <TableCell className="font-mono text-xs">
                    {consumption.meter_number ?? '—'}
                  </TableCell>
                  <TableCell>
                    <CustomerTypeBadge customer_type={consumption.customer_type} />
                  </TableCell>
                  <TableCell className="font-mono text-xs">
                    {consumption.previous_index.toLocaleString('fr-FR', {
                      maximumFractionDigits: 1,
                    })}
                  </TableCell>
                  <TableCell className="font-mono text-xs">
                    {consumption.current_index.toLocaleString('fr-FR', {
                      maximumFractionDigits: 1,
                    })}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-foreground">
                        {consumption.consumption_kwh.toLocaleString('fr-FR', {
                          maximumFractionDigits: 1,
                        })}{' '}
                        kWh
                      </span>
                      <div className="h-1.5 w-16 overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full bg-secondary"
                          style={{ width: `${Math.max(6, ratio * 100)}%` }}
                        />
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-xs font-medium">
                    {unitPrice > 0
                      ? formatCurrency(consumption.consumption_kwh * unitPrice)
                      : '—'}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
          <TableFooter>
            <TableRow>
              <TableCell colSpan={7} className="text-xs font-semibold">
                Total ({filtered.length} consommation
                {filtered.length === 1 ? '' : 's'})
              </TableCell>
              <TableCell className="text-xs font-semibold">
                {totalConsumption.toLocaleString('fr-FR', {
                  maximumFractionDigits: 1,
                })}{' '}
                kWh
              </TableCell>
              <TableCell className="text-xs font-semibold">
                {unitPrice > 0 ? formatCurrency(totalConsumption * unitPrice) : '—'}
              </TableCell>
            </TableRow>
          </TableFooter>
        </Table>
      )}
    </div>
  );
}
