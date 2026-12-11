import { z } from 'zod';
import { inspectionResultSchema } from '../schemas/inspection-result.schema';

export type InspectionResult = z.infer<typeof inspectionResultSchema>;