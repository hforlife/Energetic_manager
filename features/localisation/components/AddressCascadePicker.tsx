'use client';

import * as React from 'react';
import { FiMapPin, FiList } from 'react-icons/fi';
import { Input } from '@/components/ui/input';
import { RegionSelect } from './RegionSelect';
import { CitySelect } from './CitySelect';
import { CommuneSelect } from './CommuneSelect';
import { NeighborhoodSelect } from './NeighborhoodSelect';
import { useLocalisationStore } from '../store/localisation.store';
import { addressRepository } from '../repositories/address.repository';
import type { Address, CreateAddressPayload } from '../types/address.types';

export interface AddressPickerHandle {
  resolve: () => Promise<string | null>;
}

interface AddressOption {
  id: string;
  label: string;
}

interface AddressCascadePickerProps {
  existingAddresses?: AddressOption[];
  defaultExistingId?: string | null;
  label?: string;
}

export const AddressCascadePicker = React.forwardRef<AddressPickerHandle, AddressCascadePickerProps>(
  ({ existingAddresses, defaultExistingId, label = 'Adresse' }, ref) => {
    const selectedRegionId = useLocalisationStore((s) => s.selectedRegionId);
    const selectedCityId = useLocalisationStore((s) => s.selectedCityId);
    const selectedCommuneId = useLocalisationStore((s) => s.selectedCommuneId);
    const resetSelection = useLocalisationStore((s) => s.resetSelection);

    const [mode, setMode] = React.useState<'existing' | 'create'>(() =>
      defaultExistingId ? 'existing' : 'create',
    );
    const [selectedAddressId, setSelectedAddressId] = React.useState(defaultExistingId ?? '');
    const [neighborhoodId, setNeighborhoodId] = React.useState<string | null>(null);
    const [addressLine, setAddressLine] = React.useState('');
    const [latitude, setLatitude] = React.useState('');
    const [longitude, setLongitude] = React.useState('');
    const [fetchedAddresses, setFetchedAddresses] = React.useState<AddressOption[]>([]);

    const hasExisting = (existingAddresses?.length ?? 0) > 0 || fetchedAddresses.length > 0;

    React.useEffect(() => {
      if (existingAddresses?.length) return;
      let active = true;
      addressRepository
        .list({ per_page: 100 })
        .then((response) => {
          if (active) {
            setFetchedAddresses(
              response.data.map((address: Address) => ({
                id: address.id,
                label: address.address_line,
              })),
            );
          }
        })
        .catch(() => undefined);
      return () => { active = false; };
    }, [existingAddresses]);

    React.useEffect(() => () => { resetSelection(); }, [resetSelection]);

    const options = hasExisting
      ? (existingAddresses?.length ? existingAddresses : fetchedAddresses)
      : [];

    React.useImperativeHandle(ref, () => ({
      resolve: async () => {
        if (mode === 'existing' && selectedAddressId) {
          return selectedAddressId;
        }
        if (mode === 'create') {
          if (!neighborhoodId || !addressLine.trim()) {
            return defaultExistingId ?? null;
          }
          const payload: CreateAddressPayload = {
            neighborhood_id: neighborhoodId,
            address_line: addressLine.trim(),
            latitude: latitude ? Number(latitude) : null,
            longitude: longitude ? Number(longitude) : null,
          };
          const address = await addressRepository.create(payload);
          return address.id;
        }
        return defaultExistingId ?? null;
      },
    }));

    return (
      <div className="space-y-3">
        <div className="flex items-center gap-2 text-sm font-medium text-foreground">
          <FiMapPin className="h-4 w-4 text-secondary" />
          {label}
        </div>

        {hasExisting && (
          <div className="flex gap-2 border-b border-border pb-2">
            <button
              type="button"
              onClick={() => setMode('existing')}
              className={`text-xs px-3 py-1 rounded-full transition-colors ${
                mode === 'existing'
                  ? 'bg-secondary/15 text-secondary font-semibold'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <FiList className="inline h-3 w-3 mr-1" />
              Existante
            </button>
            <button
              type="button"
              onClick={() => setMode('create')}
              className={`text-xs px-3 py-1 rounded-full transition-colors ${
                mode === 'create'
                  ? 'bg-secondary/15 text-secondary font-semibold'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <FiMapPin className="inline h-3 w-3 mr-1" />
              Nouvelle
            </button>
          </div>
        )}

        {mode === 'existing' && (
          <select
            value={selectedAddressId}
            onChange={(e) => setSelectedAddressId(e.target.value)}
            className="input-base w-full"
          >
            <option value="">Sélectionner une adresse...</option>
            {options.map((addr) => (
              <option key={addr.id} value={addr.id}>
                {addr.label}
              </option>
            ))}
          </select>
        )}

        {mode === 'create' && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">Région</label>
              <RegionSelect value={selectedRegionId} />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">Ville</label>
              <CitySelect regionId={selectedRegionId} value={selectedCityId} />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">Commune</label>
              <CommuneSelect cityId={selectedCityId} value={selectedCommuneId} />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">Quartier</label>
              <NeighborhoodSelect
                communeId={selectedCommuneId}
                value={neighborhoodId}
                onChange={setNeighborhoodId}
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-xs font-medium text-muted-foreground">Libellé de l&apos;adresse</label>
              <Input
                placeholder="Ex: Rue 123, Porte 45"
                value={addressLine}
                onChange={(e) => setAddressLine(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">Latitude</label>
              <Input
                type="number"
                step="any"
                placeholder="Ex: 12.6392"
                value={latitude}
                onChange={(e) => setLatitude(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">Longitude</label>
              <Input
                type="number"
                step="any"
                placeholder="Ex: -8.0029"
                value={longitude}
                onChange={(e) => setLongitude(e.target.value)}
              />
            </div>
          </div>
        )}
      </div>
    );
  },
);

AddressCascadePicker.displayName = 'AddressCascadePicker';