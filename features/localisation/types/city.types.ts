import { z } from "zod";
import {
  citySchema,
  createCitySchema,
  updateCitySchema,
} from "../schemas/city.schema";
import type { Region } from "./region.types";

export type City = z.infer<typeof citySchema>;
export type CreateCityPayload = z.infer<typeof createCitySchema>;
export type UpdateCityPayload = z.infer<typeof updateCitySchema>;

/** City enrichie avec sa région (jointure API) */
export type CityWithRegion = City & {
  region?: Region;
};