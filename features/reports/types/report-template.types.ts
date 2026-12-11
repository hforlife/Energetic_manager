import { z } from 'zod';
import { reportTemplateSchema } from '../schemas/report-template.schema';

export type ReportTemplate = z.infer<typeof reportTemplateSchema>;

export interface ReportTemplateWithLabels extends ReportTemplate {
  created_by_name?: string;
}

export interface CreateReportTemplatePayload {
  name: string;
  content_html?: string | null;
  active?: boolean;
}

export type UpdateReportTemplatePayload = Partial<CreateReportTemplatePayload>;