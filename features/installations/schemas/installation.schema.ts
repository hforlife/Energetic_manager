import { z } from 'zod';

export const installationStatusEnum = z.enum([
  'ACTIVE',
  'INACTIVE',
  'EN_ATTENTE',
  'RESILIE',
]);

export const installationTypeEnum = z.enum([
  'RESIDENTIEL',
  'COMMERCIAL',
  'INDUSTRIEL',
  'ADMINISTRATIF',
]);

export const connectionTypeEnum = z.enum([
  'MONOPHASE',
  'TRIPHASE',
  'BRANCHEMENT_DIRECT',
]);

export const installationSchema = z.object({
  id: z.string().uuid(),
  subscriber_id: z.string().uuid(),
  address_id: z.string().uuid().nullable().optional(),
  installation_number: z.string().min(1).max(30),
  installation_type: installationTypeEnum,
  connection_type: connectionTypeEnum,
  contracted_power: z.number().nullable().optional(),
  connection_date: z.string().nullable().optional(),
  status: installationStatusEnum.default('ACTIVE'),
  description: z.string().max(1000).nullable().optional(),
  created_at: z.string().nullable().optional(),
  updated_at: z.string().nullable().optional(),
});

export const createInstallationSchema = installationSchema.omit({
  id: true,
  installation_number: true,
  created_at: true,
  updated_at: true,
});

export const updateInstallationSchema = createInstallationSchema.partial();

export type InstallationSchema = typeof installationSchema;
