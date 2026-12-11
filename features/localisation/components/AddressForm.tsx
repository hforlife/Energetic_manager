'use client';

import * as React from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { FiMapPin } from 'react-icons/fi';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { RegionSelect } from './RegionSelect';
import { CitySelect } from './CitySelect';
import { CommuneSelect } from './CommuneSelect';
import { NeighborhoodSelect } from './NeighborhoodSelect';
import { useLocalisationStore } from '../store/localisation.store';
import {
  createAddressSchema,
} from '../schemas/address.schema';
import type { CreateAddressPayload, Address } from '../types';

export interface AddressFormProps {
  defaultValues?: Partial<CreateAddressPayload>;
  onSubmit: (payload: CreateAddressPayload) => Promise<void> | void;
  isSubmitting?: boolean;
  submitLabel?: string;
}

interface AddressFormValues extends CreateAddressPayload {
  region_id?: string | null;
  city_id?: string | null;
  commune_id?: string | null;
}

export function AddressForm({
  defaultValues,
  onSubmit,
  isSubmitting,
  submitLabel = 'Enregistrer',
}: AddressFormProps) {
  const selectedRegionId = useLocalisationStore((s) => s.selectedRegionId);
  const selectedCityId = useLocalisationStore((s) => s.selectedCityId);
  const selectedCommuneId = useLocalisationStore((s) => s.selectedCommuneId);
  const resetSelection = useLocalisationStore((s) => s.resetSelection);

  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AddressFormValues>({
    resolver: zodResolver(createAddressSchema),
    defaultValues: {
      address_line: '',
      neighborhood_id: null,
      latitude: null,
      longitude: null,
      ...defaultValues,
    },
  });

  React.useEffect(() => {
    return () => {
      resetSelection();
    };
  }, [resetSelection]);

  const submitHandler = handleSubmit(async (values) => {
    const { region_id, city_id, commune_id, ...payload } = values;
    await onSubmit(payload as CreateAddressPayload);
  });

  return (
    <form onSubmit={submitHandler} className="card-base space-y-5">
      <div className="flex items-center gap-2 text-primary">
        <FiMapPin className="h-5 w-5" />
        <h3 className="font-semibold">Localisation de l'adresse</h3>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-foreground">Région</label>
          <RegionSelect value={selectedRegionId} />
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium text-foreground">Ville</label>
          <CitySelect regionId={selectedRegionId} value={selectedCityId} />
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium text-foreground">Commune</label>
          <CommuneSelect cityId={selectedCityId} value={selectedCommuneId} />
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium text-foreground">Quartier</label>
          <Controller
            control={control}
            name="neighborhood_id"
            render={({ field }) => (
              <NeighborhoodSelect
                communeId={selectedCommuneId}
                value={field.value}
                onChange={field.onChange}
                error={!!errors.neighborhood_id}
              />
            )}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-sm font-medium text-foreground">
          Adresse détaillée
        </label>
        <Input
          placeholder="Ex: Rue 123, Porte 45"
          error={!!errors.address_line}
          {...register('address_line')}
        />
        {errors.address_line && (
          <p className="text-xs text-status-urgent-fg">
            {errors.address_line.message}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-foreground">
            Latitude
          </label>
          <Input
            type="number"
            step="any"
            placeholder="Ex: 12.6392"
            error={!!errors.latitude}
            {...register('latitude', { valueAsNumber: true })}
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium text-foreground">
            Longitude
          </label>
          <Input
            type="number"
            step="any"
            placeholder="Ex: -8.0029"
            error={!!errors.longitude}
            {...register('longitude', { valueAsNumber: true })}
          />
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <Button type="submit" variant="primary" isLoading={isSubmitting}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}