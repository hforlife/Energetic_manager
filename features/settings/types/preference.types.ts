import type { z } from 'zod';
import { userPreferenceSchema } from '../schemas/preference.schema';

/** Préférence personnelle de l'utilisateur connecté. */
export type UserPreference = z.infer<typeof userPreferenceSchema>;

/** Payload d'enregistrement des préférences (clé => valeur). */
export type UpdatePreferencesPayload = Record<string, unknown>;

/** Clés des préférences gérées par l'application. */
export const PREFERENCE_KEYS = {
  THEME: 'theme',
  DENSITY: 'density',
  DATE_FORMAT: 'date_format',
  NOTIFICATIONS_IN_APP: 'notifications_in_app',
  NOTIFICATIONS_EMAIL: 'notifications_email',
  NOTIFICATIONS_SMS: 'notifications_sms',
  NOTIFICATIONS_PUSH: 'notifications_push',
} as const;

/** Densités d'affichage disponibles. */
export type Density = 'comfortable' | 'compact';
