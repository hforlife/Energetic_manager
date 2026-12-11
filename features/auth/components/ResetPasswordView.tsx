'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { MdLock, MdVisibility, MdVisibilityOff, MdArrowForward, MdCheckCircle } from 'react-icons/md';
import { useAuthStore } from '../store/auth.store';
import { resetPasswordSchema, type ResetPasswordFormValues } from '../schemas';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token') ?? '';
  const email = searchParams.get('email') ?? '';
  const resetPassword = useAuthStore((s) => s.resetPassword);
  const isLoading = useAuthStore((s) => s.isLoading);
  const error = useAuthStore((s) => s.error);
  const clearError = useAuthStore((s) => s.clearError);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [done, setDone] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { email, token, password: '', password_confirmation: '' },
  });

  const onSubmit = async (values: ResetPasswordFormValues) => {
    clearError();
    try {
      await resetPassword(values);
      setDone(true);
    } catch {
      // L'erreur est exposée via le store
    }
  };

  if (done) {
    return (
      <div className="space-y-4 text-center">
        <MdCheckCircle className="mx-auto h-12 w-12 text-success" />
        <p className="text-sm text-foreground">Votre mot de passe a été réinitialisé.</p>
        <Button variant="primary" fullWidth onClick={() => router.push('/login')}>
          Se connecter
        </Button>
      </div>
    );
  }

  if (!token) {
    return (
      <div className="space-y-4 text-center">
        <p className="text-sm text-muted-foreground">
          Lien de réinitialisation invalide ou incomplet. Veuillez réessayer.
        </p>
        <Link href="/forgot-password" className="block text-center text-xs text-secondary hover:underline font-bold">
          Demander un nouveau lien
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 text-xs">
      <Controller
        name="password"
        control={control}
        render={({ field }) => (
          <>
            <Input
              label="Nouveau mot de passe"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              leftIcon={MdLock}
              rightIcon={showPassword ? MdVisibilityOff : MdVisibility}
              onRightIconClick={() => setShowPassword((v) => !v)}
              error={Boolean(errors.password)}
              {...field}
            />
            {errors.password && (
              <p className="mt-1 text-xs text-danger">{errors.password.message}</p>
            )}
          </>
        )}
      />

      <Controller
        name="password_confirmation"
        control={control}
        render={({ field }) => (
          <>
            <Input
              label="Confirmer le mot de passe"
              type={showConfirm ? 'text' : 'password'}
              autoComplete="new-password"
              leftIcon={MdLock}
              rightIcon={showConfirm ? MdVisibilityOff : MdVisibility}
              onRightIconClick={() => setShowConfirm((v) => !v)}
              error={Boolean(errors.password_confirmation)}
              {...field}
            />
            {errors.password_confirmation && (
              <p className="mt-1 text-xs text-danger">{errors.password_confirmation.message}</p>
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
        Réinitialiser le mot de passe
      </Button>
    </form>
  );
}

export function ResetPasswordView() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-md bg-card rounded-3xl shadow-[0_25px_50px_-12px_rgba(0,0,0,0.25)] border border-border-custom p-6 sm:p-8">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl bg-white p-2 shadow-lg ring-1 ring-black/5">
            <img src="/logo.png" alt="PGI-EDM" className="w-full h-full object-cover" />
          </div>
          <h1 className="text-xl font-black text-secondary">Réinitialisation</h1>
          <p className="mt-1 text-xs text-muted-foreground">
            Choisissez un nouveau mot de passe pour votre compte.
          </p>
        </div>

        <Suspense fallback={null}>
          <ResetPasswordForm />
        </Suspense>
      </div>
    </div>
  );
}