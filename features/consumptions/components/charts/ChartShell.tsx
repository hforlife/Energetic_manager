'use client';

import * as React from 'react';
import { useSyncExternalStore } from 'react';

const emptySubscribe = () => () => {};

/**
 * Enveloppe client-only pour les graphiques Chart.js / Recharts.
 *
 * Chart.js écrit directement dans le DOM (canvas, observers de redimensionnement).
 * Monté pendant l'hydratation ou démonté par StrictMode / changement d'onglet,
 * il conserve des références vers des nœuds retirés par React et provoque
 * « Failed to execute 'insertBefore' on 'Node' » au commit suivant.
 *
 * Ce wrapper garantit qu'aucun graphique n'est rendu avant que le navigateur
 * soit maître de son conteneur (rendu uniquement côté client).
 */
export function ChartShell({ children }: { children: React.ReactNode }) {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  if (!isClient) {
    return <div className="h-full w-full animate-pulse rounded-xl bg-muted/40" aria-hidden />;
  }

  return <>{children}</>;
}
