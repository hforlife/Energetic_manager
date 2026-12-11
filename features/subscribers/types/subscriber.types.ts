import { z } from 'zod';
import {
  subscriberSchema,
  createSubscriberSchema,
  updateSubscriberSchema,
  customerTypeEnum,
  subscriberAccountStatusEnum,
  genderEnum,
} from '../schemas/subscriber.schema';

export type Subscriber = z.infer<typeof subscriberSchema>;
export type CreateSubscriberPayload = z.infer<typeof createSubscriberSchema>;
export type UpdateSubscriberPayload = z.infer<typeof updateSubscriberSchema>;
export type CustomerType = z.infer<typeof customerTypeEnum>;
export type SubscriberAccountStatus = z.infer<typeof subscriberAccountStatusEnum>;
export type Gender = z.infer<typeof genderEnum>;

export interface SubscriberWithAddresses extends Subscriber {
  addresses: {
    id: string;
    address_id: string;
    is_primary: boolean;
    address_line: string;
    neighborhood_name?: string;
  }[];
}
