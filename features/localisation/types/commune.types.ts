import { z } from "zod";
import {
  communeSchema,
  createCommuneSchema,
  updateCommuneSchema,
} from "../schemas/commune.schema";
import type { City } from "./city.types";

export type Commune = z.infer<typeof communeSchema>;
export type CreateCommunePayload = z.infer<typeof createCommuneSchema>;
export type UpdateCommunePayload = z.infer<typeof updateCommuneSchema>;

/** Commune enrichie avec sa ville (jointure API) */
export type CommuneWithCity = Commune & {
  city?: City;
};