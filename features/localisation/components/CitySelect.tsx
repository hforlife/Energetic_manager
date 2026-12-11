'use client';

import * as React from 'react';
import { Select, type SelectOption } from '@/components/ui/select';
import { useLocalisationStore } from '../store/localisation.store';

export interface CitySelectProps {
  regionId?: string | null;
  value?: string | null;
  onChange?: (cityId: string | null) => void;
  disabled?: boolean;
  error?: boolean;
  placeholder?: string;
}

export function CitySelect({
  regionId,
  value,
  onChange,
  disabled,
  error,
  placeholder = 'Sélectionner une ville',
}: CitySelectProps) {
  const cities = useLocalisationStore((s) => s.cities);
  const selectCity = useLocalisationStore((s) => s.selectCity);
  const isLoading = useLocalisationStore((s) => s.isLoading);

  const options: SelectOption[] = cities.map((city) => ({
    value: city.id,
    label: city.name,
  }));

  const handleChange = (cityId: string) => {
    selectCity(cityId);
    onChange?.(cityId);
  };

  const isDisabled = disabled || isLoading || !regionId;

  return (
    <Select
      value={value ?? undefined}
      onValueChange={handleChange}
      options={options}
      placeholder={
        !regionId
          ? "Choisissez d'abord une région"
          : isLoading
          ? 'Chargement...'
          : placeholder
      }
      disabled={isDisabled}
      error={error}
    />
  );
}