import { z } from 'zod';

/** Types de valeur gérés par le catalogue des paramètres système. */
export const settingTypeEnum = z.enum([
  'string',
  'text',
  'integer',
  'decimal',
  'boolean',
  'enum',
]);

/** Valeur acceptée par un paramètre de type `enum`. */
export const settingOptionSchema = z.object({
  value: z.string(),
  label: z.string(),
});

export const settingSchema = z.object({
  id: z.string().uuid(),
  group: z.string(),
  key: z.string(),
  type: settingTypeEnum,
  label: z.string(),
  description: z.string().nullable(),
  options: z.array(settingOptionSchema).nullable(),
  value: z.unknown(),
  is_public: z.boolean(),
  updated_at: z.string().nullable().optional(),
});

export type SettingSchema = typeof settingSchema;
