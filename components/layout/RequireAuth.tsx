'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuthStore } from '@/features/auth/store/auth.store';
import { useSettingsStore } from '@/features/settings/store/settings.store';

/**
 * Garde d'authentification + restauration de session.
 *
 * Au montage, interroge `/auth/me` : si un cookie httpOnly de session existe
 * (Sanctum stateful), la session est restaurée automatiquement — un F5
 * ne déconnecte plus. Sinon, redirige vers `/login?next=...`.
 *
 * Les préférences personnelles et les paramètres publics sont chargés en
 * parallèle : ils pilotent le thème, la densité d'affichage, le format de
 * date et le nom de l'application.
 */
export function RequireAuth({ children }: { children: React.ReactNode }) {
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn);
  const fetchMe = useAuthStore((s) => s.fetchMe);
  const fetchPreferences = useSettingsStore((s) => s.fetchPreferences);
  const fetchPublicSettings = useSettingsStore((s) => s.fetchPublicSettings);
  const router = useRouter();
  const pathname = usePathname();
  const [bootstrapped, setBootstrapped] = useState(false);

  useEffect(() => {
    let active = true;
    fetchMe()
      .catch(() => {
        // 401 sur /auth/me = pas de session : l'état reste déconnecté.
      })
      .finally(() => {
        if (active) setBootstrapped(true);
      });
    return () => {
      active = false;
    };
  }, [fetchMe]);

  useEffect(() => {
    // Préférences personnelles : thème, densité, format de date, canaux de
    // notification. Chargées une fois la session restaurée pour éviter
    // d'envoyer une requête 401 sur une session expirée.
    if (!isLoggedIn) return;

    let active = true;

    fetchPreferences()
      .catch(() => undefined)
      .finally(() => {
        if (!active) return;
        // Paramètres publics : nom de l'application, coordonnées, tarif
        // unitaire par kWh (affichage public uniquement).
        fetchPublicSettings().catch(() => undefined);
      });

    return () => {
      active = false;
    };
  }, [isLoggedIn, fetchPreferences, fetchPublicSettings]);

  useEffect(() => {
    if (bootstrapped && !isLoggedIn) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    }
  }, [bootstrapped, isLoggedIn, pathname, router]);

  if (!bootstrapped || !isLoggedIn) {
    return null;
  }

  return <>{children}</>;
}
