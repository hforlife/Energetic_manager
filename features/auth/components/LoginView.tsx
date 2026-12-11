'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { MdEmail, MdLock, MdVisibility, MdVisibilityOff, MdArrowForward, MdShield, MdKey } from 'react-icons/md';
import { useAuthStore, hasPermission } from '../store/auth.store';
import { sidebarNavItems } from '@/config/navigation';
import { loginSchema, type LoginFormValues } from '../schemas';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Icon } from '@/components/ui/icon';

function firstAllowedRoute(user: ReturnType<typeof useAuthStore.getState>['currentUser']): string {
  const first = sidebarNavItems.find(
    (item) => !item.permission || hasPermission(user, item.permission)
  );
  return first?.href ?? '/';
}

export function LoginView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const login = useAuthStore((s) => s.login);
  const isLoading = useAuthStore((s) => s.isLoading);
  const error = useAuthStore((s) => s.error);
  const clearError = useAuthStore((s) => s.clearError);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values: LoginFormValues) => {
    clearError();
    try {
      await login(values);
      const next = searchParams.get('next');
      const user = useAuthStore.getState().currentUser;
      const target = next?.startsWith('/') ? sidebarNavItems.find((i) => i.href === next) : undefined;
      const canGo = target ? target.permission === undefined || hasPermission(user, target.permission) : false;
      router.push(canGo && next ? next : firstAllowedRoute(user));
    } catch {
      // L'erreur est exposée via le store
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-8">
      <div className="max-w-4xl w-full bg-card rounded-3xl shadow-[0_25px_50px_-12px_rgba(0,0,0,0.25)] overflow-hidden grid grid-cols-1 md:grid-cols-2 border border-border-custom">
        {/* Left Side: Brand Visual Banner */}
        <div className="bg-linear-to-br from-[#001A38] via-[#003B73] to-[#0054A6] p-6 sm:p-8 text-white flex flex-col justify-between relative overflow-hidden">
          <div className="absolute -bottom-20 -right-20 w-64 h-64 bg-blue-500/20 rounded-full blur-3xl" />

          <div className="space-y-4 relative z-10">
            <div className="w-14 h-14 rounded-2xl bg-white p-2 flex items-center justify-center shadow-lg overflow-hidden">
              <img src="/logo.png" alt="PGI-EDM" className="w-full h-full object-cover" />
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-tight">PGI-EDM</h1>
              <p className="text-xs text-blue-200 font-medium mt-1">
                Plateforme Intégrée de Gestion &amp; Exploitation Réseau
              </p>
            </div>
          </div>

          <div className="space-y-3 relative z-10 py-8">
            <div className="flex items-center gap-3 text-xs text-blue-100 bg-white/10 backdrop-blur-md p-3 rounded-xl border border-white/10">
              <MdShield className="w-5 h-5 text-emerald-400 shrink-0" />
              <span>Contrôle technique certifié &amp; géolocalisation haute précision</span>
            </div>
            <div className="flex items-center gap-3 text-xs text-blue-100 bg-white/10 backdrop-blur-md p-3 rounded-xl border border-white/10">
              <MdKey className="w-5 h-5 text-amber-400 shrink-0" />
              <span>Supervision anti-fraude et télé-relevé des compteurs</span>
            </div>
          </div>

          <div className="text-[11px] text-blue-300 font-mono relative z-10">
            Énergie du Mali (EDM-SA) © 2026
          </div>
        </div>

        {/* Right Side: Login Form */}
        <div className="p-6 sm:p-8 flex flex-col justify-between space-y-5">
          <div>
            <h2 className="text-2xl font-black text-secondary">Connexion Sécurisée</h2>
            <p className="text-xs text-muted-foreground mt-1">
              Entrez vos identifiants professionnels pour accéder à l&apos;espace.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 text-xs">
            <Controller
              name="email"
              control={control}
              render={({ field }) => (
                <>
                  <Input
                    label="Identifiant / Email EDM"
                    type="text"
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

            <Controller
              name="password"
              control={control}
              render={({ field }) => (
                <>
                  <Input
                    label="Mot de passe"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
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

            {error && (
              <div className="rounded-xl bg-status-urgent-bg px-3 py-2.5 text-xs text-status-urgent-fg">
                {error.message}
              </div>
            )}

            <div className="flex items-center justify-between pt-1">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  className="rounded text-secondary"
                />
                <span className="text-muted-foreground font-medium">Se souvenir de moi</span>
              </label>
              <Link href="/forgot-password" className="text-secondary hover:underline font-bold">
                Mot de passe oublié ?
              </Link>
            </div>

            <Button
              type="submit"
              variant="primary"
              fullWidth
              isLoading={isLoading}
              rightIcon={MdArrowForward}
              className="py-3.5"
            >
              Se connecter
            </Button>
          </form>

          <div className="pt-4 border-t border-border-custom text-[10px] text-muted-foreground flex items-center gap-1.5">
            <Icon icon={MdShield} size={12} />
            Connexion sécurisée — vos identifiants sont chiffrés
          </div>
        </div>
      </div>
    </div>
  );
}