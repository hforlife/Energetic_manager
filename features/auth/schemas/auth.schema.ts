import { z } from 'zod';

const emailOrEmployeeCode = z.string().min(1, 'Identifiant ou email requis').refine(
  (val) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const employeeCodeRegex = /^EDM-\d{4}$/i;
    return emailRegex.test(val) || employeeCodeRegex.test(val);
  },
  { message: 'Format invalide : email (ex: user@edm.ml) ou identifiant EDM (ex: EDM-0001)' }
);

export const loginSchema = z.object({
  email: emailOrEmployeeCode,
  password: z.string().min(1, 'Mot de passe requis'),
});

export type LoginFormValues = z.infer<typeof loginSchema>;

export const forgotPasswordSchema = z.object({
  email: z.string().email('Adresse email invalide').min(1, 'Adresse email requise'),
});

export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z
  .object({
    email: z.string().email('Adresse email invalide').min(1, 'Adresse email requise'),
    token: z.string().min(6, 'Code de réinitialisation invalide'),
    password: z
      .string()
      .min(8, 'Le mot de passe doit contenir au moins 8 caractères'),
    password_confirmation: z.string(),
  })
  .refine((data) => data.password === data.password_confirmation, {
    path: ['password_confirmation'],
    message: 'Les mots de passe ne correspondent pas',
  });

export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;