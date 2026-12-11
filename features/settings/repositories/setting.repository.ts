import { apiClient } from '@/lib/api/client';
import type { ApiCollectionResponse } from '@/lib/api/api.types';
import type { Setting, UpdateSettingsPayload } from '../types/setting.types';

/**
 * Paramètres système de la plateforme.
 *
 * Les endpoints vivent sous `/v1` (contrairement à la localisation, aux
 * utilisateurs ou aux réclamations).
 */
const BASE_URL = '/v1/settings';

export const settingRepository = {
  /** Tous les paramètres (réservé aux administrateurs). */
  async list(): Promise<Setting[]> {
    const { data } = await apiClient.get<ApiCollectionResponse<Setting>>(BASE_URL);
    return data.data;
  },

  /** Paramètres publics : lisibles par tout utilisateur authentifié. */
  async listPublic(): Promise<Setting[]> {
    const { data } = await apiClient.get<ApiCollectionResponse<Setting>>(
      `${BASE_URL}/public`
    );
    return data.data;
  },

  /** Enregistre les valeurs fournies et renvoie l'état complet. */
  async update(values: UpdateSettingsPayload): Promise<Setting[]> {
    const { data } = await apiClient.put<ApiCollectionResponse<Setting>>(BASE_URL, {
      values,
    });
    return data.data;
  },

  /** Restaure les valeurs par défaut du catalogue. */
  async reset(): Promise<Setting[]> {
    const { data } = await apiClient.post<ApiCollectionResponse<Setting>>(
      `${BASE_URL}/reset`
    );
    return data.data;
  },
};
