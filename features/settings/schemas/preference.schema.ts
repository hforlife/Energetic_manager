import { z } from 'zod';
import { settingOptionSchema, settingTypeEnum } from './setting.schema';

/**
 * Préférence personnelle : définition (catalogue backend) + valeur
 * actuellement retenue pour l'utilisateur.
 */
export const userPreferenceSchema = z.object({
  key: z.string(),
  type: settingTypeEnum,
  label: z.string(),
  description: z.string().nullable(),
  options: z.array(settingOptionSchema).nullable(),
  value: z.unknown(),
});

export type UserPreferenceSchema = typeof userPreferenceSchema;
