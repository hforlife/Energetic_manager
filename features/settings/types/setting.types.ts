import type { z } from 'zod';
import { settingSchema } from '../schemas/setting.schema';
import type { settingOptionSchema, settingTypeEnum } from '../schemas/setting.schema';

/** Paramètre système (configuration de la plateforme). */
export type Setting = z.infer<typeof settingSchema>;

export type SettingType = z.infer<typeof settingTypeEnum>;

export type SettingOption = z.infer<typeof settingOptionSchema>;

/** Groupes fonctionnels de paramètres, dans l'ordre d'affichage. */
export const SETTING_GROUP_LABELS: Record<string, string> = {
  general: 'Général',
  organization: 'Organisation',
  consumption: 'Consommation',
  security: 'Sécurité',
  notifications: 'Notifications',
};

export const SETTING_GROUP_ORDER = [
  'general',
  'organization',
  'consumption',
  'security',
  'notifications',
];

/** Payload d'enregistrement des paramètres système. */
export type UpdateSettingsPayload = Record<string, unknown>;

/** Clés des paramètres système utilisés par l'interface. */
export const SETTING_KEYS = {
  APP_NAME: 'general.app_name',
  DEFAULT_DATE_FORMAT: 'general.date_format',
  ORGANIZATION_NAME: 'organization.name',
  ORGANIZATION_EMAIL: 'organization.email',
  ORGANIZATION_PHONE: 'organization.phone',
  ORGANIZATION_ADDRESS: 'organization.address',
  DEFAULT_PRICE_PER_KWH: 'consumption.default_price_per_kwh',
  ALERT_THRESHOLD_KWH: 'consumption.alert_threshold_kwh',
} as const;

/** Valeur d'un paramètre système par sa clé (undefined si absent). */
export function getSettingValue(
  settings: Setting[],
  key: string
): unknown {
  return settings.find((setting) => setting.key === key)?.value;
}

/** Valeur d'un paramètre système par sa clé, convertie en chaîne. */
export function getSettingString(
  settings: Setting[],
  key: string,
  fallback = ''
): string {
  const value = getSettingValue(settings, key);

  if (value === null || value === undefined) return fallback;

  return String(value);
}

/** Valeur d'un paramètre système par sa clé, convertie en nombre. */
export function getSettingNumber(
  settings: Setting[],
  key: string,
  fallback = 0
): number {
  const value = Number(getSettingValue(settings, key));

  return Number.isFinite(value) ? value : fallback;
}
