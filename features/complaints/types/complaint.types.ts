import { z } from 'zod';
import {
  complaintSchema,
  complaintPriorityEnum,
  complaintChannelEnum,
} from '../schemas/complaint.schema';

export type Complaint = z.infer<typeof complaintSchema>;
export type ComplaintPriority = z.infer<typeof complaintPriorityEnum>;
export type ComplaintChannel = z.infer<typeof complaintChannelEnum>;

export interface ComplaintWithLabels extends Complaint {
  category_name?: string;
  status_name?: string;
  handled_by_name?: string;
  subscriber_number?: string;
}

export interface CreateComplaintPayload {
  complaint_number?: string;
  subscriber_id?: string | null;
  category_id: string;
  status_id: string;
  handled_by?: string | null;
  address_id?: string | null;
  channel?: ComplaintChannel | null;
  priority?: ComplaintPriority | null;
  subcategory?: string | null;
  description?: string | null;
  submitted_at?: string | null;
}

export type UpdateComplaintPayload = Partial<CreateComplaintPayload>;