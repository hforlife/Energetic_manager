import { z } from 'zod';

export const subscriberAddressSchema = z.object({
  id: z.string().uuid(),
  subscriber_id: z.string().uuid(),
  address_id: z.string().uuid(),
  is_primary: z.boolean().default(false),
  created_at: z.string().datetime().nullable().optional(),
  updated_at: z.string().datetime().nullable().optional(),
});

export const createSubscriberAddressSchema = subscriberAddressSchema.omit({
  id: true,
  created_at: true,
  updated_at: true,
});

export type SubscriberAddressSchema = typeof subscriberAddressSchema;
