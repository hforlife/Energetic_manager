'use client';

import { usePathname, notFound } from 'next/navigation';
import { sidebarNavItems } from '@/config/navigation';
import { useAuthStore, hasPermission } from '@/features/auth/store/auth.store';

/**
 * Verrouille l'accès direct aux pages (URL) selon la permission du menu.
 * La barre latérale masque déjà les onglets interdits ; ce garde bloque
 * aussi la navigation directe vers une route non permise en servant une
 * page not-found générique (aucune information sur l'existence de la route).
 */
export function RequirePageAccess({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const currentUser = useAuthStore((s) => s.currentUser);

  const current = sidebarNavItems.find(
    (item) => pathname === item.href || pathname.startsWith(`${item.href}/`)
  );

  if (current?.permission && !hasPermission(currentUser, current.permission)) {
    notFound();
  }

  return <>{children}</>;
}