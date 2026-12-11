'use client';

import * as React from 'react';
import { Select, type SelectOption } from '@/components/ui/select';
import { useLocalisationStore } from '../store/localisation.store';

export interface RegionSelectProps {
  value?: string | null;
  onChange?: (regionId: string | null) => void;
  disabled?: boolean;
  error?: boolean;
  placeholder?: string;
}

export function RegionSelect({
  value,
  onChange,
  disabled,
  error,
  placeholder = 'Sélectionner une région',
}: RegionSelectProps) {
  const regions = useLocalisationStore((s) => s.regions);
  const fetchRegions = useLocalisationStore((s) => s.fetchRegions);
  const selectRegion = useLocalisationStore((s) => s.selectRegion);
  const isLoading = useLocalisationStore((s) => s.isLoading);

  React.useEffect(() => {
    if (regions.length === 0) {
      fetchRegions();
    }
  }, [regions.length, fetchRegions]);

  const options: SelectOption[] = regions.map((region) => ({
    value: region.id,
    label: region.name,
  }));

  const handleChange = (regionId: string) => {
    selectRegion(regionId);
    onChange?.(regionId);
  };

  return (
    <Select
      value={value ?? undefined}
      onValueChange={handleChange}
      options={options}
      placeholder={isLoading ? 'Chargement...' : placeholder}
      disabled={disabled || isLoading}
      error={error}
    />
  );
}