import { z } from "zod";
import {
  neighborhoodSchema,
  createNeighborhoodSchema,
  updateNeighborhoodSchema,
} from "../schemas/neighborhood.schema";
import type { Commune } from "./commune.types";

export type Neighborhood = z.infer<typeof neighborhoodSchema>;
export type CreateNeighborhoodPayload = z.infer<
  typeof createNeighborhoodSchema
>;
export type UpdateNeighborhoodPayload = z.infer<
  typeof updateNeighborhoodSchema
>;

/** Neighborhood enrichi avec sa commune (jointure API) */
export type NeighborhoodWithCommune = Neighborhood & {
  commune?: Commune;
};