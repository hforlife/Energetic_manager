import { create } from 'zustand';
import { preferenceRepository, profileRepository, settingRepository } from '../repositories';
import type {
  Profile,
  Setting,
  UpdatePasswordPayload,
  UpdatePreferencesPayload,
  UpdateProfilePayload,
  UpdateSettingsPayload,
  UserPreference,
} from '../types';
import { PREFERENCE_KEYS } from '../types/preference.types';
import type { ApiError } from '@/lib/api/client';
import { setDateFormat } from '@/lib/utils/format';

/**
 * Applique la densité d'affichage choisie par l'utilisateur.
 *
 * L'attribut `data-density` est posé sur `<html>` : les règles CSS de
 * compacité (voir `app/globals.css`) s'appliquent à toute l'application.
 */
function applyDensity(density: unknown): void {
  if (typeof document === 'undefined') return;

  document.documentElement.setAttribute(
    'data-density',
    density === 'compact' ? 'compact' : 'comfortable'
  );
}

/**
 * Applique les préférences qui ne dépendent pas d'un contexte React
 * (densité et format de date). Le thème est appliqué par le
 * `ThemeProvider`, qui s'abonne à ce store.
 */
function applyPreferences(preferences: UserPreference[]): void {
  const byKey = new Map(preferences.map((preference) => [preference.key, preference.value]));

  applyDensity(byKey.get(PREFERENCE_KEYS.DENSITY));

  const dateFormat = byKey.get(PREFERENCE_KEYS.DATE_FORMAT);
  setDateFormat(typeof dateFormat === 'string' ? dateFormat : null);
}

/** Valeur d'une préférence par sa clé. */
export function getPreferenceValue(
  preferences: UserPreference[],
  key: string
): unknown {
  return preferences.find((preference) => preference.key === key)?.value;
}

interface SettingsState {
  /* Préférences personnelles */
  preferences: UserPreference[];
  preferencesLoading: boolean;

  /* Paramètres système (administration) */
  settings: Setting[];
  settingsLoading: boolean;

  /* Paramètres publics (logo, coordonnées, format par défaut) */
  publicSettings: Setting[];
  publicSettingsLoading: boolean;

  /* Profil de l'utilisateur connecté */
  profile: Profile | null;
  profileLoading: boolean;

  error: ApiError | null;
  successMessage: string | null;

  fetchPreferences: () => Promise<void>;
  updatePreferences: (payload: UpdatePreferencesPayload) => Promise<void>;
  resetPreferences: () => Promise<void>;

  fetchSettings: () => Promise<void>;
  updateSettings: (payload: UpdateSettingsPayload) => Promise<void>;
  resetSettings: () => Promise<void>;

  fetchPublicSettings: () => Promise<void>;

  fetchProfile: () => Promise<void>;
  updateProfile: (payload: UpdateProfilePayload) => Promise<void>;
  updatePassword: (payload: UpdatePasswordPayload) => Promise<void>;

  clearError: () => void;
  clearSuccess: () => void;
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  preferences: [],
  preferencesLoading: false,
  settings: [],
  settingsLoading: false,
  publicSettings: [],
  publicSettingsLoading: false,
  profile: null,
  profileLoading: false,
  error: null,
  successMessage: null,

  fetchPreferences: async () => {
    set({ preferencesLoading: true, error: null });
    try {
      const preferences = await preferenceRepository.list();
      applyPreferences(preferences);
      set({ preferences, preferencesLoading: false });
    } catch (error) {
      set({ error: error as ApiError, preferencesLoading: false });
      throw error;
    }
  },

  updatePreferences: async (payload) => {
    set({ error: null, successMessage: null });
    try {
      const preferences = await preferenceRepository.update(payload);
      applyPreferences(preferences);
      set({ preferences, successMessage: 'Préférences enregistrées.' });
    } catch (error) {
      set({ error: error as ApiError });
      throw error;
    }
  },

  resetPreferences: async () => {
    set({ error: null, successMessage: null });
    try {
      const preferences = await preferenceRepository.reset();
      applyPreferences(preferences);
      set({ preferences, successMessage: 'Préférences réinitialisées.' });
    } catch (error) {
      set({ error: error as ApiError });
      throw error;
    }
  },

  fetchSettings: async () => {
    set({ settingsLoading: true, error: null });
    try {
      const settings = await settingRepository.list();
      set({ settings, settingsLoading: false });
    } catch (error) {
      set({ error: error as ApiError, settingsLoading: false });
      throw error;
    }
  },

  updateSettings: async (payload) => {
    set({ error: null, successMessage: null });
    try {
      const settings = await settingRepository.update(payload);
      set({ settings, successMessage: 'Paramètres enregistrés.' });
      // Les paramètres publics peuvent avoir changé (nom de l'app,
      // coordonnées, format de date par défaut) : on les recharge.
      await get().fetchPublicSettings();
    } catch (error) {
      set({ error: error as ApiError });
      throw error;
    }
  },

  resetSettings: async () => {
    set({ error: null, successMessage: null });
    try {
      const settings = await settingRepository.reset();
      set({ settings, successMessage: 'Paramètres réinitialisés.' });
      await get().fetchPublicSettings();
    } catch (error) {
      set({ error: error as ApiError });
      throw error;
    }
  },

  fetchPublicSettings: async () => {
    set({ publicSettingsLoading: true });
    try {
      const publicSettings = await settingRepository.listPublic();
      set({ publicSettings, publicSettingsLoading: false });
    } catch (error) {
      set({ error: error as ApiError, publicSettingsLoading: false });
    }
  },

  fetchProfile: async () => {
    set({ profileLoading: true, error: null });
    try {
      const profile = await profileRepository.get();
      set({ profile, profileLoading: false });
    } catch (error) {
      set({ error: error as ApiError, profileLoading: false });
      throw error;
    }
  },

  updateProfile: async (payload) => {
    set({ error: null, successMessage: null });
    try {
      const profile = await profileRepository.update(payload);
      set({ profile, successMessage: 'Profil mis à jour.' });
    } catch (error) {
      set({ error: error as ApiError });
      throw error;
    }
  },

  updatePassword: async (payload) => {
    set({ error: null, successMessage: null });
    try {
      await profileRepository.updatePassword(payload);
      set({
        successMessage:
          'Mot de passe modifié. Vos sessions ont été fermées : reconnectez-vous.',
      });
    } catch (error) {
      set({ error: error as ApiError });
      throw error;
    }
  },

  clearError: () => set({ error: null }),
  clearSuccess: () => set({ successMessage: null }),
}));
