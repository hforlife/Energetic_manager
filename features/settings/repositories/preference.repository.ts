import { apiClient } from '@/lib/api/client';
import type { ApiCollectionResponse } from '@/lib/api/api.types';
import type { UpdatePreferencesPayload, UserPreference } from '../types/preference.types';

const BASE_URL = '/v1/user-preferences';

export const preferenceRepository = {
  /** Préférences de l'utilisateur connecté (définition + valeur). */
  async list(): Promise<UserPreference[]> {
    const { data } = await apiClient.get<ApiCollectionResponse<UserPreference>>(
      BASE_URL
    );
    return data.data;
  },

  /** Enregistre les préférences fournies et renvoie l'état complet. */
  async update(preferences: UpdatePreferencesPayload): Promise<UserPreference[]> {
    const { data } = await apiClient.put<ApiCollectionResponse<UserPreference>>(
      BASE_URL,
      { preferences }
    );
    return data.data;
  },

  /** Restaure les préférences par défaut de l'utilisateur. */
  async reset(): Promise<UserPreference[]> {
    const { data } = await apiClient.post<ApiCollectionResponse<UserPreference>>(
      `${BASE_URL}/reset`
    );
    return data.data;
  },
};
