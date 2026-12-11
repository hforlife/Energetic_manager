import { z } from 'zod';

export const notificationChannelEnum = z.enum(['EMAIL', 'SMS', 'PUSH', 'IN_APP']);

export const notificationStatusEnum = z.enum(['EN ATTENTE', 'ENVOYEE', 'ECHEC', 'LUE']);

export const notificationSchema = z.object({
  id: z.string().uuid(),
  user_id: z.string().uuid().nullable().optional(),
  subscriber_id: z.string().uuid().nullable().optional(),
  channel: notificationChannelEnum,
  title: z.string().max(150),
  message: z.string(),
  status: notificationStatusEnum,
  is_read: z.boolean().optional(),
  sent_at: z.string().datetime().nullable().optional(),
  read_at: z.string().datetime().nullable().optional(),
  created_at: z.string().datetime().nullable().optional(),
  updated_at: z.string().datetime().nullable().optional(),
});

export const createNotificationSchema = notificationSchema.omit({
  id: true,
  status: true,
  is_read: true,
  sent_at: true,
  read_at: true,
  created_at: true,
  updated_at: true,
});

export type NotificationSchema = typeof notificationSchema;
