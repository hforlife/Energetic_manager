import { z } from "zod";
import {
  regionSchema,
  createRegionSchema,
  updateRegionSchema,
} from "../schemas/region.schema";

export type Region = z.infer<typeof regionSchema>;
export type CreateRegionPayload = z.infer<typeof createRegionSchema>;
export type UpdateRegionPayload = z.infer<typeof updateRegionSchema>;