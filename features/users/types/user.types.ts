import { z } from 'zod';
import { userSchema, createUserSchema, updateUserSchema, userStatusEnum } from '../schemas/user.schema';

export type User = z.infer<typeof userSchema>;
export type CreateUserPayload = z.infer<typeof createUserSchema>;
export type UpdateUserPayload = z.infer<typeof updateUserSchema>;
export type UserStatus = z.infer<typeof userStatusEnum>;

export interface UserWithRoles extends User {
  roles: { id: string; name: string }[];
}
