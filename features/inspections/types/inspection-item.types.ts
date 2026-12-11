import { z } from 'zod';
import { inspectionItemSchema } from '../schemas/inspection-item.schema';

export type InspectionItem = z.infer<typeof inspectionItemSchema>;

export interface CreateInspectionItemPayload {
  code?: string | null;
  label: string;
  result?: string | null;
  observation?: string | null;
}

export type UpdateInspectionItemPayload = Partial<CreateInspectionItemPayload>;