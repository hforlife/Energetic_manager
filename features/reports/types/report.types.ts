import { z } from 'zod';
import { reportSchema, reportStatusEnum } from '../schemas/report.schema';

export type Report = z.infer<typeof reportSchema>;
export type ReportStatus = z.infer<typeof reportStatusEnum>;

export interface ReportWithLabels extends Report {
  template_name?: string;
  mission_number?: string;
  created_by_name?: string;
}

export interface CreateReportPayload {
  report_number?: string;
  template_id?: string | null;
  mission_id: string;
  created_by?: string | null;
  title: string;
  content_html?: string | null;
  conclusion?: string | null;
}

export type UpdateReportPayload = Partial<CreateReportPayload>;