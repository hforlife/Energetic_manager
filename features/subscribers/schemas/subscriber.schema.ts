import { z } from 'zod';

export const customerTypeEnum = z.enum(['PARTICULIER', 'ENTREPRISE', 'ADMINISTRATION', 'ONG']);
export const subscriberAccountStatusEnum = z.enum(['ACTIF', 'INACTIF', 'SUSPENDU', 'RESILIE', 'BLOQUE']);
export const genderEnum = z.enum(['M', 'F', 'AUTRE']);

export const subscriberSchema = z.object({
  id: z.string().uuid(),
  subscriber_number: z.string().min(1).max(30),
  customer_type: customerTypeEnum.default('PARTICULIER'),
  first_name: z.string().min(1).max(100),
  last_name: z.string().min(1).max(100),
  gender: genderEnum.nullable().optional(),
  phone: z.string().max(20).nullable().optional(),
  email: z.string().email().max(255).nullable().optional(),
  id_document: z.string().max(50).nullable().optional(),
  account_status: subscriberAccountStatusEnum.default('ACTIF'),
  created_at: z.string().datetime().nullable().optional(),
  updated_at: z.string().datetime().nullable().optional(),
});

export const createSubscriberSchema = subscriberSchema.omit({
  id: true,
  subscriber_number: true,
  created_at: true,
  updated_at: true,
});

export const updateSubscriberSchema = createSubscriberSchema.partial();

export type SubscriberSchema = typeof subscriberSchema;
