import { z } from "zod";
import {
  addressSchema,
  createAddressSchema,
  updateAddressSchema,
} from "../schemas/address.schema";
import type { Neighborhood } from "./neighborhood.types";

export type Address = z.infer<typeof addressSchema>;
export type CreateAddressPayload = z.infer<typeof createAddressSchema>;
export type UpdateAddressPayload = z.infer<typeof updateAddressSchema>;

/** Address enrichie avec son quartier (jointure API) */
export type AddressWithNeighborhood = Address & {
  neighborhood?: Neighborhood;
};

/**
 * Représentation complète de la hiérarchie géographique
 * utile pour l'affichage type "fil d'ariane" d'une adresse
 */
export type FullLocationHierarchy = {
  region?: { id: string; name: string; code: string };
  city?: { id: string; name: string };
  commune?: { id: string; name: string };
  neighborhood?: { id: string; name: string };
  address?: Address;
};