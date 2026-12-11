import { z } from "zod";

/**
 * Schéma de base — reflète la table `neighborhoods`
 * commune_id: FK -> communes.id, name: varchar(50)
 */
export const neighborhoodSchema = z.object({
  id: z.string().uuid(),
  commune_id: z.string().uuid({ message: "La commune est requise" }),
  name: z
    .string()
    .min(1, "Le nom est requis")
    .max(50, "50 caractères maximum"),
  created_at: z.string().datetime().nullable().optional(),
  updated_at: z.string().datetime().nullable().optional(),
});

export const createNeighborhoodSchema = neighborhoodSchema.omit({
  id: true,
  created_at: true,
  updated_at: true,
});

export const updateNeighborhoodSchema = createNeighborhoodSchema.partial();

export type NeighborhoodSchema = typeof neighborhoodSchema;