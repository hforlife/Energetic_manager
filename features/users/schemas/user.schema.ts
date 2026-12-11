import { z } from 'zod';

export const userStatusEnum = z.enum(['ACTIVE', 'INACTIVE', 'SUSPENDED']);

export const userSchema = z.object({
  id: z.string().uuid(),
  employee_code: z.string().min(1).max(20),
  first_name: z.string().min(1).max(100),
  last_name: z.string().min(1).max(100),
  email: z.string().email().max(255),
  email_verified_at: z.string().datetime().nullable().optional(),
  phone: z.string().max(20).nullable().optional(),
  status: userStatusEnum.default('ACTIVE'),
  last_login_at: z.string().datetime().nullable().optional(),
  created_at: z.string().datetime().nullable().optional(),
  updated_at: z.string().datetime().nullable().optional(),
});

export const createUserSchema = userSchema.omit({
  id: true,
  email_verified_at: true,
  last_login_at: true,
  created_at: true,
  updated_at: true,
}).extend({
  password: z.string().min(8, 'Le mot de passe doit contenir au moins 8 caractères'),
  role_ids: z.array(z.string().uuid()).optional(),
});

export const updateUserSchema = createUserSchema.omit({ password: true }).partial();

export type UserSchema = typeof userSchema;
