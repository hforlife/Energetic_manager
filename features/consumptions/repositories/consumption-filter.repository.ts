import type { ApiPaginatedResponse } from '@/lib/api/api.types';
import {
  addressRepository,
  cityRepository,
  communeRepository,
  neighborhoodRepository,
  regionRepository,
} from '@/features/localisation/repositories';
import { installationRepository } from '@/features/installations/repositories';
import { meterRepository } from '@/features/meters/repositories';
import type { Region } from '@/features/localisation/types';

export interface ConsumptionRegionContext {
  regions: Region[];
  regionIdByMeterId: Record<string, string>;
}

async function fetchAllPages<T>(
  fetchPage: (page: number) => Promise<ApiPaginatedResponse<T>>
): Promise<T[]> {
  const firstPage = await fetchPage(1);
  const remainingPages = Array.from(
    { length: Math.max(0, firstPage.meta.last_page - 1) },
    (_, index) => index + 2
  );
  const rest = await Promise.all(remainingPages.map((page) => fetchPage(page)));

  return [firstPage, ...rest].flatMap((page) => page.data);
}

async function loadRegionContext(): Promise<ConsumptionRegionContext> {
  const [
    regions,
    cities,
    communes,
    neighborhoods,
    addresses,
    installations,
    meters,
  ] = await Promise.all([
    fetchAllPages((page) => regionRepository.list({ page, per_page: 100 })),
    fetchAllPages((page) => cityRepository.list({ page, per_page: 100 })),
    fetchAllPages((page) => communeRepository.list({ page, per_page: 100 })),
    fetchAllPages((page) => neighborhoodRepository.list({ page, per_page: 100 })),
    fetchAllPages((page) => addressRepository.list({ page, per_page: 100 })),
    fetchAllPages((page) => installationRepository.list({ page, per_page: 100 })),
    fetchAllPages((page) => meterRepository.list({ page, per_page: 100 })),
  ]);

  const addressById = new Map(addresses.map((address) => [address.id, address]));
  const neighborhoodById = new Map(
    neighborhoods.map((neighborhood) => [neighborhood.id, neighborhood])
  );
  const communeById = new Map(communes.map((commune) => [commune.id, commune]));
  const cityById = new Map(cities.map((city) => [city.id, city]));
  const installationById = new Map(
    installations.map((installation) => [installation.id, installation])
  );

  const regionIdByMeterId: Record<string, string> = {};

  for (const meter of meters) {
    if (!meter.installation_id) continue;

    const installation = installationById.get(meter.installation_id);
    if (!installation?.address_id) continue;

    const address = addressById.get(installation.address_id);
    if (!address?.neighborhood_id) continue;

    const neighborhood = neighborhoodById.get(address.neighborhood_id);
    if (!neighborhood) continue;

    const commune = communeById.get(neighborhood.commune_id);
    if (!commune) continue;

    const city = cityById.get(commune.city_id);
    if (!city?.region_id) continue;

    regionIdByMeterId[meter.id] = city.region_id;
  }

  return {
    regions: [...regions].sort((a, b) => a.name.localeCompare(b.name, 'fr')),
    regionIdByMeterId,
  };
}

let regionContextPromise: Promise<ConsumptionRegionContext> | null = null;

export const consumptionFilterRepository = {
  async loadRegionContext(): Promise<ConsumptionRegionContext> {
    if (!regionContextPromise) {
      regionContextPromise = loadRegionContext().catch((error) => {
        regionContextPromise = null;
        throw error;
      });
    }

    return regionContextPromise;
  },
};
