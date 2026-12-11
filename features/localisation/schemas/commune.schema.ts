import { z } from "zod";

/**
 * Schéma de base — reflète la table `communes`
 * city_id: FK -> cities.id, name: string (sans limite explicite en DB)
 */
export const communeSchema = z.object({
  id: z.string().uuid(),
  city_id: z.string().uuid({ message: "La ville est requise" }),
  name: z.string().min(1, "Le nom est requis").max(255),
  created_at: z.string().datetime().nullable().optional(),
  updated_at: z.string().datetime().nullable().optional(),
});

export const createCommuneSchema = communeSchema.omit({
  id: true,
  created_at: true,
  updated_at: true,
});

export const updateCommuneSchema = createCommuneSchema.partial();

export type CommuneSchema = typeof communeSchema;