'use client';

import React from 'react';
import Link from 'next/link';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { MdEmail, MdArrowForward, MdArrowBack, MdCheckCircle } from 'react-icons/md';
import { useAuthStore } from '../store/auth.store';
import { forgotPasswordSchema, type ForgotPasswordFormValues } from '../schemas';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export function ForgotPasswordView() {
  const forgotPassword = useAuthStore((s) => s.forgotPassword);
  const isLoading = useAuthStore((s) => s.isLoading);
  const error = useAuthStore((s) => s.error);
  const clearError = useAuthStore((s) => s.clearError);
  const [sent, setSent] = React.useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  const onSubmit = async (values: ForgotPasswordFormValues) => {
    clearError();
    try {
      await forgotPassword(values);
      setSent(true);
    } catch {
      // L'erreur est exposée via le store
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-md bg-card rounded-3xl shadow-[0_25px_50px_-12px_rgba(0,0,0,0.25)] border border-border-custom p-6 sm:p-8">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl bg-white p-2 shadow-lg ring-1 ring-black/5">
            <img src="/logo.png" alt="PGI-EDM" className="w-full h-full object-cover" />
          </div>
          <h1 className="text-xl font-black text-secondary">Mot de passe oublié</h1>
          <p className="mt-1 text-xs text-muted-foreground">
            Saisissez votre adresse email — un lien de réinitialisation vous sera envoyé.
          </p>
        </div>

        {sent ? (
          <div className="space-y-4 text-center">
            <MdCheckCircle className="mx-auto h-12 w-12 text-success" />
            <p className="text-sm text-foreground">
              Si un compte existe pour cette adresse, un lien de réinitialisation a été envoyé.
            </p>
            <Button variant="outline" fullWidth onClick={() => setSent(false)}>
              Renvoyer l&apos;email
            </Button>
            <Link
              href="/login"
              className="block text-center text-xs text-secondary hover:underline font-bold"
            >
              Retour à la connexion
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 text-xs">
            <Controller
              name="email"
              control={control}
              render={({ field }) => (
                <>
                  <Input
                    label="Adresse email"
                    type="email"
                    autoComplete="email"
                    leftIcon={MdEmail}
                    error={Boolean(errors.email)}
                    {...field}
                  />
                  {errors.email && (
                    <p className="mt-1 text-xs text-danger">{errors.email.message}</p>
                  )}
                </>
              )}
            />

            {error && (
              <div className="rounded-xl bg-status-urgent-bg px-3 py-2.5 text-xs text-status-urgent-fg">
                {error.message}
              </div>
            )}

            <Button type="submit" variant="primary" fullWidth isLoading={isLoading} rightIcon={MdArrowForward}>
              Envoyer le lien
            </Button>

            <Link href="/login" className="flex items-center justify-center gap-1 text-center text-[11px] text-muted-foreground hover:text-secondary font-medium">
              <MdArrowBack className="h-3 w-3" />
              Retour à la connexion
            </Link>
          </form>
        )}
      </div>
    </div>
  );
}