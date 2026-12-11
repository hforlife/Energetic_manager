import { z } from 'zod';
import { inspectionSchema } from '../schemas/inspection.schema';
import type { InspectionItem, CreateInspectionItemPayload } from './inspection-item.types';

export type Inspection = z.infer<typeof inspectionSchema>;

export interface InspectionWithLabels extends Inspection {
  mission_number?: string;
  installation_number?: string;
  meter_number?: string;
  performer_name?: string;
  result_code?: string;
  result_name?: string;
  items: InspectionItem[];
  incident_ids: string[];
  item_count: number;
  incident_count: number;
}

export interface CreateInspectionPayload {
  inspection_number?: string;
  mission_id: string;
  installation_id?: string | null;
  meter_id?: string | null;
  performed_by?: string | null;
  result_id?: string | null;
  general_condition?: string | null;
  compliant?: boolean | null;
  location_status?: string | null;
  description?: string | null;
  observations?: string | null;
  inspection_date?: string | null;
  inspection_time?: string | null;
  digital_signature?: string | null;
}

export type UpdateInspectionPayload = Partial<CreateInspectionPayload>;

export interface InspectionItemDraft {
  code?: string;
  label: string;
  result?: string | null;
  observation?: string;
}

export type InspectionItemDraftPayload = CreateInspectionItemPayload;