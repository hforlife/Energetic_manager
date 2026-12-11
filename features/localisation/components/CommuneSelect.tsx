'use client';

import * as React from 'react';
import { Select, type SelectOption } from '@/components/ui/select';
import { useLocalisationStore } from '../store/localisation.store';

export interface CommuneSelectProps {
  cityId?: string | null;
  value?: string | null;
  onChange?: (communeId: string | null) => void;
  disabled?: boolean;
  error?: boolean;
  placeholder?: string;
}

export function CommuneSelect({
  cityId,
  value,
  onChange,
  disabled,
  error,
  placeholder = 'Sélectionner une commune',
}: CommuneSelectProps) {
  const communes = useLocalisationStore((s) => s.communes);
  const selectCommune = useLocalisationStore((s) => s.selectCommune);
  const isLoading = useLocalisationStore((s) => s.isLoading);

  const options: SelectOption[] = communes.map((commune) => ({
    value: commune.id,
    label: commune.name,
  }));

  const handleChange = (communeId: string) => {
    selectCommune(communeId);
    onChange?.(communeId);
  };

  const isDisabled = disabled || isLoading || !cityId;

  return (
    <Select
      value={value ?? undefined}
      onValueChange={handleChange}
      options={options}
      placeholder={
        !cityId
          ? "Choisissez d'abord une ville"
          : isLoading
          ? 'Chargement...'
          : placeholder
      }
      disabled={isDisabled}
      error={error}
    />
  );
}