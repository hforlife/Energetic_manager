import { z } from "zod";

/**
 * Schéma de base — reflète la table `regions`
 * code: string unique, name: varchar(100)
 */
export const regionSchema = z.object({
  id: z.string().uuid(),
  code: z.string().min(1, "Le code est requis").max(50),
  name: z
    .string()
    .min(1, "Le nom est requis")
    .max(100, "100 caractères maximum"),
  created_at: z.string().datetime().nullable().optional(),
  updated_at: z.string().datetime().nullable().optional(),
});

/**
 * Schéma de création (payload envoyé à l'API)
 */
export const createRegionSchema = regionSchema.omit({
  id: true,
  created_at: true,
  updated_at: true,
});

/**
 * Schéma de mise à jour (tous les champs optionnels sauf id)
 */
export const updateRegionSchema = createRegionSchema.partial();

export type RegionSchema = typeof regionSchema;