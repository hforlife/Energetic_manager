'use client';

import * as React from 'react';
import { Select, type SelectOption } from '@/components/ui/select';
import { useLocalisationStore } from '../store/localisation.store';

export interface NeighborhoodSelectProps {
  communeId?: string | null;
  value?: string | null;
  onChange?: (neighborhoodId: string | null) => void;
  disabled?: boolean;
  error?: boolean;
  placeholder?: string;
}

export function NeighborhoodSelect({
  communeId,
  value,
  onChange,
  disabled,
  error,
  placeholder = 'Sélectionner un quartier',
}: NeighborhoodSelectProps) {
  const neighborhoods = useLocalisationStore((s) => s.neighborhoods);
  const selectNeighborhood = useLocalisationStore((s) => s.selectNeighborhood);
  const isLoading = useLocalisationStore((s) => s.isLoading);

  const options: SelectOption[] = neighborhoods.map((n) => ({
    value: n.id,
    label: n.name,
  }));

  const handleChange = (neighborhoodId: string) => {
    selectNeighborhood(neighborhoodId);
    onChange?.(neighborhoodId);
  };

  const isDisabled = disabled || isLoading || !communeId;

  return (
    <Select
      value={value ?? undefined}
      onValueChange={handleChange}
      options={options}
      placeholder={
        !communeId
          ? "Choisissez d'abord une commune"
          : isLoading
          ? 'Chargement...'
          : placeholder
      }
      disabled={isDisabled}
      error={error}
    />
  );
}