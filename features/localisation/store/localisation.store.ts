import { create } from 'zustand';

import {
  regionRepository,
  cityRepository,
  communeRepository,
  neighborhoodRepository,
  addressRepository,
} from '../repositories';

import type {
  Region,
  City,
  Commune,
  Neighborhood,
  Address,
  CreateRegionPayload,
  UpdateRegionPayload,
  CreateCityPayload,
  UpdateCityPayload,
  CreateCommunePayload,
  UpdateCommunePayload,
  CreateNeighborhoodPayload,
  UpdateNeighborhoodPayload,
  CreateAddressPayload,
  UpdateAddressPayload,
} from '../types';

import type { ApiError } from '@/lib/api/client';

interface LocalisationState {
  // --- Listes (référentiel) ---
  regions: Region[];
  cities: City[];
  communes: Commune[];
  neighborhoods: Neighborhood[];
  addresses: Address[];

  // --- Sélection en cascade (utilisée par les Select dépendants) ---
  selectedRegionId: string | null;
  selectedCityId: string | null;
  selectedCommuneId: string | null;
  selectedNeighborhoodId: string | null;

  // --- État UI ---
  isLoading: boolean;
  error: ApiError | null;

  // --- Actions de chargement ---
  fetchRegions: () => Promise<void>;
  fetchCitiesByRegion: (regionId: string) => Promise<void>;
  fetchCommunesByCity: (cityId: string) => Promise<void>;
  fetchNeighborhoodsByCommune: (communeId: string) => Promise<void>;
  fetchAddresses: () => Promise<void>;

  // --- Actions de sélection (cascade) ---
  selectRegion: (regionId: string | null) => void;
  selectCity: (cityId: string | null) => void;
  selectCommune: (communeId: string | null) => void;
  selectNeighborhood: (neighborhoodId: string | null) => void;
  resetSelection: () => void;

  // --- CRUD Region ---
  createRegion: (payload: CreateRegionPayload) => Promise<Region>;
  updateRegion: (id: string, payload: UpdateRegionPayload) => Promise<Region>;
  deleteRegion: (id: string) => Promise<void>;

  // --- CRUD City ---
  createCity: (payload: CreateCityPayload) => Promise<City>;
  updateCity: (id: string, payload: UpdateCityPayload) => Promise<City>;
  deleteCity: (id: string) => Promise<void>;

  // --- CRUD Commune ---
  createCommune: (payload: CreateCommunePayload) => Promise<Commune>;
  updateCommune: (id: string, payload: UpdateCommunePayload) => Promise<Commune>;
  deleteCommune: (id: string) => Promise<void>;

  // --- CRUD Neighborhood ---
  createNeighborhood: (
    payload: CreateNeighborhoodPayload
  ) => Promise<Neighborhood>;
  updateNeighborhood: (
    id: string,
    payload: UpdateNeighborhoodPayload
  ) => Promise<Neighborhood>;
  deleteNeighborhood: (id: string) => Promise<void>;

  // --- CRUD Address ---
  createAddress: (payload: CreateAddressPayload) => Promise<Address>;
  updateAddress: (id: string, payload: UpdateAddressPayload) => Promise<Address>;
  deleteAddress: (id: string) => Promise<void>;

  clearError: () => void;
}

export const useLocalisationStore = create<LocalisationState>((set, get) => ({
  regions: [],
  cities: [],
  communes: [],
  neighborhoods: [],
  addresses: [],

  selectedRegionId: null,
  selectedCityId: null,
  selectedCommuneId: null,
  selectedNeighborhoodId: null,

  isLoading: false,
  error: null,

  // --- Chargement ---
  fetchRegions: async () => {
    set({ isLoading: true, error: null });
    try {
      const regions = await regionRepository.listAll();
      set({ regions, isLoading: false });
    } catch (error) {
      set({ error: error as ApiError, isLoading: false });
    }
  },

  fetchCitiesByRegion: async (regionId) => {
    set({ isLoading: true, error: null });
    try {
      const cities = await cityRepository.listByRegion(regionId);
      set({ cities, isLoading: false });
    } catch (error) {
      set({ error: error as ApiError, isLoading: false });
    }
  },

  fetchCommunesByCity: async (cityId) => {
    set({ isLoading: true, error: null });
    try {
      const communes = await communeRepository.listByCity(cityId);
      set({ communes, isLoading: false });
    } catch (error) {
      set({ error: error as ApiError, isLoading: false });
    }
  },

  fetchNeighborhoodsByCommune: async (communeId) => {
    set({ isLoading: true, error: null });
    try {
      const neighborhoods = await neighborhoodRepository.listByCommune(
        communeId
      );
      set({ neighborhoods, isLoading: false });
    } catch (error) {
      set({ error: error as ApiError, isLoading: false });
    }
  },

  fetchAddresses: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await addressRepository.list();
      set({ addresses: response.data, isLoading: false });
    } catch (error) {
      set({ error: error as ApiError, isLoading: false });
    }
  },

  // --- Sélection en cascade ---
  // Sélectionner un parent réinitialise systématiquement les enfants
  // pour éviter les incohérences (ex: garder un quartier d'une autre commune)
  selectRegion: (regionId) => {
    set({
      selectedRegionId: regionId,
      selectedCityId: null,
      selectedCommuneId: null,
      selectedNeighborhoodId: null,
      cities: [],
      communes: [],
      neighborhoods: [],
    });
    if (regionId) {
      get().fetchCitiesByRegion(regionId);
    }
  },

  selectCity: (cityId) => {
    set({
      selectedCityId: cityId,
      selectedCommuneId: null,
      selectedNeighborhoodId: null,
      communes: [],
      neighborhoods: [],
    });
    if (cityId) {
      get().fetchCommunesByCity(cityId);
    }
  },

  selectCommune: (communeId) => {
    set({
      selectedCommuneId: communeId,
      selectedNeighborhoodId: null,
      neighborhoods: [],
    });
    if (communeId) {
      get().fetchNeighborhoodsByCommune(communeId);
    }
  },

  selectNeighborhood: (neighborhoodId) => {
    set({ selectedNeighborhoodId: neighborhoodId });
  },

  resetSelection: () => {
    set({
      selectedRegionId: null,
      selectedCityId: null,
      selectedCommuneId: null,
      selectedNeighborhoodId: null,
      cities: [],
      communes: [],
      neighborhoods: [],
    });
  },

  // --- CRUD Region ---
  createRegion: async (payload) => {
    const region = await regionRepository.create(payload);
    set((state) => ({ regions: [...state.regions, region] }));
    return region;
  },

  updateRegion: async (id, payload) => {
    const updated = await regionRepository.update(id, payload);
    set((state) => ({
      regions: state.regions.map((r) => (r.id === id ? updated : r)),
    }));
    return updated;
  },

  deleteRegion: async (id) => {
    await regionRepository.remove(id);
    set((state) => ({ regions: state.regions.filter((r) => r.id !== id) }));
  },

  // --- CRUD City ---
  createCity: async (payload) => {
    const city = await cityRepository.create(payload);
    set((state) => ({ cities: [...state.cities, city] }));
    return city;
  },

  updateCity: async (id, payload) => {
    const updated = await cityRepository.update(id, payload);
    set((state) => ({
      cities: state.cities.map((c) => (c.id === id ? updated : c)),
    }));
    return updated;
  },

  deleteCity: async (id) => {
    await cityRepository.remove(id);
    set((state) => ({ cities: state.cities.filter((c) => c.id !== id) }));
  },

  // --- CRUD Commune ---
  createCommune: async (payload) => {
    const commune = await communeRepository.create(payload);
    set((state) => ({ communes: [...state.communes, commune] }));
    return commune;
  },

  updateCommune: async (id, payload) => {
    const updated = await communeRepository.update(id, payload);
    set((state) => ({
      communes: state.communes.map((c) => (c.id === id ? updated : c)),
    }));
    return updated;
  },

  deleteCommune: async (id) => {
    await communeRepository.remove(id);
    set((state) => ({
      communes: state.communes.filter((c) => c.id !== id),
    }));
  },

  // --- CRUD Neighborhood ---
  createNeighborhood: async (payload) => {
    const neighborhood = await neighborhoodRepository.create(payload);
    set((state) => ({
      neighborhoods: [...state.neighborhoods, neighborhood],
    }));
    return neighborhood;
  },

  updateNeighborhood: async (id, payload) => {
    const updated = await neighborhoodRepository.update(id, payload);
    set((state) => ({
      neighborhoods: state.neighborhoods.map((n) =>
        n.id === id ? updated : n
      ),
    }));
    return updated;
  },

  deleteNeighborhood: async (id) => {
    await neighborhoodRepository.remove(id);
    set((state) => ({
      neighborhoods: state.neighborhoods.filter((n) => n.id !== id),
    }));
  },

  // --- CRUD Address ---
  createAddress: async (payload) => {
    const address = await addressRepository.create(payload);
    set((state) => ({ addresses: [...state.addresses, address] }));
    return address;
  },

  updateAddress: async (id, payload) => {
    const updated = await addressRepository.update(id, payload);
    set((state) => ({
      addresses: state.addresses.map((a) => (a.id === id ? updated : a)),
    }));
    return updated;
  },

  deleteAddress: async (id) => {
    await addressRepository.remove(id);
    set((state) => ({
      addresses: state.addresses.filter((a) => a.id !== id),
    }));
  },

  clearError: () => set({ error: null }),
}));