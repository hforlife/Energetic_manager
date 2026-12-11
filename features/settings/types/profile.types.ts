import type { z } from 'zod';
import { profileSchema } from '../schemas/profile.schema';

/** Profil de l'utilisateur connecté. */
export type Profile = z.infer<typeof profileSchema>;

export type UpdateProfilePayload = {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
};

export type UpdatePasswordPayload = {
  current_password: string;
  password: string;
  password_confirmation: string;
};
