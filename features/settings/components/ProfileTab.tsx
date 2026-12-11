'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import {
  FiAlertCircle,
  FiCheckCircle,
  FiKey,
  FiSave,
  FiUser,
} from 'react-icons/fi';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useSettingsStore } from '../store/settings.store';
import { useAuthStore } from '@/features/auth/store/auth.store';
import {
  updatePasswordSchema,
  updateProfileSchema,
} from '../schemas/profile.schema';
import type { Profile } from '../types';
import type { ApiError } from '@/lib/api/client';

type FieldErrors = Record<string, string>;

/** Transforme les erreurs de validation Laravel en erreurs de champ. */
function toFieldErrors(error: ApiError): FieldErrors {
  const fieldErrors: FieldErrors = {};

  Object.entries(error.fieldErrors ?? {}).forEach(([key, messages]) => {
    if (messages?.length) fieldErrors[key] = messages[0];
  });

  return fieldErrors;
}

/** Erreurs de validation Zod → erreurs de champ. */
function toZodFieldErrors(issues: Array<{ path: PropertyKey[]; message: string }>): FieldErrors {
  const fieldErrors: FieldErrors = {};

  issues.forEach((issue) => {
    const key = String(issue.path[0] ?? '');
    if (key && !fieldErrors[key]) fieldErrors[key] = issue.message;
  });

  return fieldErrors;
}

export function ProfileTab() {
  const router = useRouter();

  const profile = useSettingsStore((s) => s.profile);
  const profileLoading = useSettingsStore((s) => s.profileLoading);
  const fetchProfile = useSettingsStore((s) => s.fetchProfile);
  const updateProfile = useSettingsStore((s) => s.updateProfile);
  const updatePassword = useSettingsStore((s) => s.updatePassword);

  const fetchMe = useAuthStore((s) => s.fetchMe);

  const [profileForm, setProfileForm] = React.useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
  });
  const [loadedProfile, setLoadedProfile] = React.useState<Profile | null>(null);
  const [profileErrors, setProfileErrors] = React.useState<FieldErrors>({});
  const [profileError, setProfileError] = React.useState<string | null>(null);
  const [profileSuccess, setProfileSuccess] = React.useState<string | null>(null);
  const [isSavingProfile, setIsSavingProfile] = React.useState(false);

  const [passwordForm, setPasswordForm] = React.useState({
    current_password: '',
    password: '',
    password_confirmation: '',
  });
  const [passwordErrors, setPasswordErrors] = React.useState<FieldErrors>({});
  const [passwordError, setPasswordError] = React.useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = React.useState<string | null>(null);
  const [isSavingPassword, setIsSavingPassword] = React.useState(false);

  React.useEffect(() => {
    if (!profile) fetchProfile().catch(() => undefined);
  }, [profile, fetchProfile]);

  // Le formulaire suit le profil chargé : la saisie est réinitialisée à
  // chaque nouvelle version du profil renvoyée par le serveur.
  if (profile && profile !== loadedProfile) {
    setLoadedProfile(profile);
    setProfileForm({
      first_name: profile.first_name ?? '',
      last_name: profile.last_name ?? '',
      email: profile.email ?? '',
      phone: profile.phone ?? '',
    });
  }

  const handleProfileSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setProfileError(null);
    setProfileSuccess(null);

    const parsed = updateProfileSchema.safeParse(profileForm);
    if (!parsed.success) {
      setProfileErrors(toZodFieldErrors(parsed.error.issues));
      return;
    }

    setProfileErrors({});
    setIsSavingProfile(true);
    try {
      await updateProfile({
        ...parsed.data,
        phone: parsed.data.phone ?? '',
      });
      setProfileSuccess('Profil mis à jour.');
      // Le Topbar affiche le nom de l'utilisateur : on le rafraîchit.
      await fetchMe().catch(() => undefined);
    } catch (caught) {
      const apiError = caught as ApiError;
      setProfileError(apiError.message);
      setProfileErrors(toFieldErrors(apiError));
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handlePasswordSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setPasswordError(null);
    setPasswordSuccess(null);

    const parsed = updatePasswordSchema.safeParse(passwordForm);
    if (!parsed.success) {
      setPasswordErrors(toZodFieldErrors(parsed.error.issues));
      return;
    }

    setPasswordErrors({});
    setIsSavingPassword(true);
    try {
      await updatePassword(parsed.data);
      setPasswordSuccess(
        'Mot de passe modifié. Vos sessions ont été fermées : reconnectez-vous.'
      );
      setPasswordForm({
        current_password: '',
        password: '',
        password_confirmation: '',
      });
      // Les sessions actives sont révoquées côté serveur : la session
      // courante ne vaut plus rien, on renvoie vers la connexion.
      setTimeout(() => {
        router.replace('/login?next=%2Fsettings');
      }, 2500);
    } catch (caught) {
      const apiError = caught as ApiError;
      setPasswordError(apiError.message);
      setPasswordErrors(toFieldErrors(apiError));
    } finally {
      setIsSavingPassword(false);
    }
  };

  if (profileLoading && !profile) {
    return (
      <div className="glass-card space-y-3">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-12 animate-pulse rounded-xl bg-muted/50" />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      {/* ------------------------------------------------- Informations --- */}
      <section className="glass-card space-y-4">
        <header className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-secondary/10 text-secondary">
            <FiUser className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-base font-semibold text-foreground">
              Informations personnelles
            </h2>
            <p className="text-xs text-muted-foreground">
              Votre matricule et vos rôles relèvent de l&apos;administration.
            </p>
          </div>
        </header>

        {profileError && (
          <p className="flex items-start gap-2 rounded-xl border border-danger/30 bg-status-urgent-bg px-3 py-2 text-xs text-status-urgent-fg">
            <FiAlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            {profileError}
          </p>
        )}

        {profileSuccess && (
          <p className="flex items-start gap-2 rounded-xl border border-success/30 bg-status-success-bg px-3 py-2 text-xs text-status-success-fg">
            <FiCheckCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            {profileSuccess}
          </p>
        )}

        <form onSubmit={handleProfileSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Prénom</label>
              <Input
                value={profileForm.first_name}
                onChange={(e) =>
                  setProfileForm((form) => ({ ...form, first_name: e.target.value }))
                }
                error={Boolean(profileErrors.first_name)}
                required
              />
              {profileErrors.first_name && (
                <p className="text-xs text-status-urgent-fg">
                  {profileErrors.first_name}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Nom</label>
              <Input
                value={profileForm.last_name}
                onChange={(e) =>
                  setProfileForm((form) => ({ ...form, last_name: e.target.value }))
                }
                error={Boolean(profileErrors.last_name)}
                required
              />
              {profileErrors.last_name && (
                <p className="text-xs text-status-urgent-fg">
                  {profileErrors.last_name}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">Email</label>
            <Input
              type="email"
              value={profileForm.email}
              onChange={(e) =>
                setProfileForm((form) => ({ ...form, email: e.target.value }))
              }
              error={Boolean(profileErrors.email)}
              required
            />
            {profileErrors.email && (
              <p className="text-xs text-status-urgent-fg">{profileErrors.email}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">Téléphone</label>
            <Input
              placeholder="Ex: +223 76 00 00 01"
              value={profileForm.phone}
              onChange={(e) =>
                setProfileForm((form) => ({ ...form, phone: e.target.value }))
              }
              error={Boolean(profileErrors.phone)}
            />
            {profileErrors.phone && (
              <p className="text-xs text-status-urgent-fg">{profileErrors.phone}</p>
            )}
          </div>

          <div className="flex items-center justify-between gap-3 rounded-xl bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
            <span>Matricule</span>
            <span className="font-mono font-medium text-foreground">
              {profile?.employee_code ?? '—'}
            </span>
          </div>

          <div className="flex justify-end">
            <Button type="submit" isLoading={isSavingProfile}>
              <FiSave className="h-4 w-4" />
              Enregistrer
            </Button>
          </div>
        </form>
      </section>

      {/* ------------------------------------------------------ Mot de passe --- */}
      <section className="glass-card space-y-4">
        <header className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-status-warning-bg text-status-warning-fg">
            <FiKey className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-base font-semibold text-foreground">
              Mot de passe
            </h2>
            <p className="text-xs text-muted-foreground">
              Le changement ferme toutes vos sessions actives.
            </p>
          </div>
        </header>

        {passwordError && (
          <p className="flex items-start gap-2 rounded-xl border border-danger/30 bg-status-urgent-bg px-3 py-2 text-xs text-status-urgent-fg">
            <FiAlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            {passwordError}
          </p>
        )}

        {passwordSuccess && (
          <p className="flex items-start gap-2 rounded-xl border border-success/30 bg-status-success-bg px-3 py-2 text-xs text-status-success-fg">
            <FiCheckCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            {passwordSuccess}
          </p>
        )}

        <form onSubmit={handlePasswordSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">
              Mot de passe actuel
            </label>
            <Input
              type="password"
              autoComplete="current-password"
              value={passwordForm.current_password}
              onChange={(e) =>
                setPasswordForm((form) => ({
                  ...form,
                  current_password: e.target.value,
                }))
              }
              error={Boolean(passwordErrors.current_password)}
              required
            />
            {passwordErrors.current_password && (
              <p className="text-xs text-status-urgent-fg">
                {passwordErrors.current_password}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">
              Nouveau mot de passe
            </label>
            <Input
              type="password"
              autoComplete="new-password"
              value={passwordForm.password}
              onChange={(e) =>
                setPasswordForm((form) => ({ ...form, password: e.target.value }))
              }
              error={Boolean(passwordErrors.password)}
              required
            />
            {passwordErrors.password && (
              <p className="text-xs text-status-urgent-fg">
                {passwordErrors.password}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">
              Confirmer le mot de passe
            </label>
            <Input
              type="password"
              autoComplete="new-password"
              value={passwordForm.password_confirmation}
              onChange={(e) =>
                setPasswordForm((form) => ({
                  ...form,
                  password_confirmation: e.target.value,
                }))
              }
              error={Boolean(passwordErrors.password_confirmation)}
              required
            />
            {passwordErrors.password_confirmation && (
              <p className="text-xs text-status-urgent-fg">
                {passwordErrors.password_confirmation}
              </p>
            )}
          </div>

          <div className="flex justify-end">
            <Button type="submit" variant="secondary" isLoading={isSavingPassword}>
              <FiKey className="h-4 w-4" />
              Modifier le mot de passe
            </Button>
          </div>
        </form>
      </section>
    </div>
  );
}
