import { z } from 'zod';
import { subscriberAddressSchema, createSubscriberAddressSchema } from '../schemas/subscriber-address.schema';

export type SubscriberAddress = z.infer<typeof subscriberAddressSchema>;
export type CreateSubscriberAddressPayload = z.infer<typeof createSubscriberAddressSchema>;
