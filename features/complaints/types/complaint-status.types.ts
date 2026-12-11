import { z } from 'zod';
import { complaintStatusSchema } from '../schemas/complaint-status.schema';

export type ComplaintStatus = z.infer<typeof complaintStatusSchema>;

export const activeStatusCodes = ['NOUVELLE', 'ASSIGNEE', 'EN_COURS'] as const;