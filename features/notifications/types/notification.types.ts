import { z } from 'zod';
import {
  notificationSchema,
  createNotificationSchema,
  notificationStatusEnum,
  notificationChannelEnum,
} from '../schemas/notification.schema';

export type Notification = z.infer<typeof notificationSchema>;
export type CreateNotificationPayload = z.infer<typeof createNotificationSchema>;
export type NotificationStatus = z.infer<typeof notificationStatusEnum>;
export type NotificationChannel = z.infer<typeof notificationChannelEnum>;