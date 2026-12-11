import { z } from 'zod';
import {
  installationSchema,
  createInstallationSchema,
  updateInstallationSchema,
  installationStatusEnum,
} from '../schemas/installation.schema';

export type Installation = z.infer<typeof installationSchema>;
export type CreateInstallationPayload = z.infer<typeof createInstallationSchema>;
export type UpdateInstallationPayload = z.infer<typeof updateInstallationSchema>;
export type InstallationStatus = z.infer<typeof installationStatusEnum>;

export interface InstallationWithRelations extends Installation {
  subscriber_name?: string;
  subscriber_number?: string;
  address_line?: string;
}

export interface InstallationSubscriberLite {
  id: string;
  number: string;
  name: string;
}

export interface InstallationAddressLite {
  id: string;
  line: string;
}