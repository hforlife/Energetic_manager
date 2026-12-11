import { z } from "zod";

/**
 * Schéma de base — reflète la table `cities`
 * region_id: FK -> regions.id, name: varchar(50)
 */
export const citySchema = z.object({
  id: z.string().uuid(),
  region_id: z.string().uuid({ message: "La région est requise" }),
  name: z
    .string()
    .min(1, "Le nom est requis")
    .max(50, "50 caractères maximum"),
  created_at: z.string().datetime().nullable().optional(),
  updated_at: z.string().datetime().nullable().optional(),
});

export const createCitySchema = citySchema.omit({
  id: true,
  created_at: true,
  updated_at: true,
});

export const updateCitySchema = createCitySchema.partial();

export type CitySchema = typeof citySchema;