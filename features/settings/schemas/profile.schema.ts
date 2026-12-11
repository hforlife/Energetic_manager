import { z } from 'zod';

/** Profil renvoyé par `GET /auth/profile`. */
export const profileSchema = z.object({
  id: z.string().uuid(),
  employee_code: z.string(),
  first_name: z.string(),
  last_name: z.string(),
  email: z.string(),
  phone: z.string().nullable(),
  status: z.string(),
  email_verified_at: z.string().nullable(),
  roles: z
    .array(
      z.object({
        id: z.string(),
        name: z.string(),
        description: z.string().nullable().optional(),
      })
    )
    .optional(),
  permissions: z.array(z.string()).optional(),
  created_at: z.string().nullable().optional(),
  updated_at: z.string().nullable().optional(),
});

export const updateProfileSchema = z.object({
  first_name: z.string().min(1, 'Le prénom est obligatoire').max(100),
  last_name: z.string().min(1, 'Le nom est obligatoire').max(100),
  email: z.string().email('Adresse email invalide').max(255),
  phone: z.string().max(30, 'Numéro de téléphone trop long'),
});

export const updatePasswordSchema = z
  .object({
    current_password: z.string().min(1, 'Le mot de passe actuel est obligatoire'),
    password: z
      .string()
      .min(8, 'Le mot de passe doit contenir au moins 8 caractères'),
    password_confirmation: z.string().min(1, 'La confirmation est obligatoire'),
  })
  .refine((data) => data.password === data.password_confirmation, {
    path: ['password_confirmation'],
    message: 'Les mots de passe ne correspondent pas',
  });

export type ProfileSchema = typeof profileSchema;
export type UpdateProfileFormValues = z.infer<typeof updateProfileSchema>;
export type UpdatePasswordFormValues = z.infer<typeof updatePasswordSchema>;
