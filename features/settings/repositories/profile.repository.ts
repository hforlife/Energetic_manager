import { apiClient } from '@/lib/api/client';
import type { ApiSingleResponse } from '@/lib/api/api.types';
import type {
  Profile,
  UpdatePasswordPayload,
  UpdateProfilePayload,
} from '../types/profile.types';

const BASE_URL = '/auth/profile';

export const profileRepository = {
  /** Profil de l'utilisateur connecté. */
  async get(): Promise<Profile> {
    const { data } = await apiClient.get<ApiSingleResponse<Profile>>(BASE_URL);
    return data.data;
  },

  /** Met à jour les informations personnelles. */
  async update(payload: UpdateProfilePayload): Promise<Profile> {
    const { data } = await apiClient.put<ApiSingleResponse<Profile>>(BASE_URL, payload);
    return data.data;
  },

  /**
   * Change le mot de passe.
   *
   * Les sessions actives sont révoquées côté serveur : la session courante
   * est invalidée à la requête suivante, l'utilisateur doit se reconnecter.
   */
  async updatePassword(payload: UpdatePasswordPayload): Promise<void> {
    await apiClient.put(`${BASE_URL}/password`, payload);
  },
};
