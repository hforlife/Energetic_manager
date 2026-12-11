import { z } from 'zod';
import { complaintCategorySchema } from '../schemas/complaint-category.schema';

export type ComplaintCategory = z.infer<typeof complaintCategorySchema>;

export interface CreateComplaintCategoryPayload {
  code: string;
  name: string;
}

export type UpdateComplaintCategoryPayload = Partial<CreateComplaintCategoryPayload>;