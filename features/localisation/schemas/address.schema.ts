import { z } from "zod";

/**
 * Schéma de base — reflète la table `addresses`
 * neighborhood_id: FK nullable -> neighborhoods.id
 * latitude/longitude: decimal(10,7) nullable
 * Pas de updated_at en DB (uniquement created_at avec useCurrent())
 */
export const addressSchema = z.object({
  id: z.string().uuid(),
  neighborhood_id: z.string().uuid().nullable().optional(),
  address_line: z
    .string()
    .min(1, "L'adresse est requise")
    .max(255, "255 caractères maximum"),
  latitude: z
    .number()
    .min(-90)
    .max(90)
    .nullable()
    .optional(),
  longitude: z
    .number()
    .min(-180)
    .max(180)
    .nullable()
    .optional(),
  created_at: z.string().datetime().nullable().optional(),
});

export const createAddressSchema = addressSchema.omit({
  id: true,
  created_at: true,
});

export const updateAddressSchema = createAddressSchema.partial();

export type AddressSchema = typeof addressSchema;