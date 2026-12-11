'use client';

import { useEffect } from 'react';
import { FiAlertTriangle, FiRefreshCw } from 'react-icons/fi';
import { Button } from '@/components/ui/button';

/**
 * Garde-fou de l'espace authentifié.
 *
 * Conserve la barre latérale et la barre supérieure : l'agent peut
 * recharger la vue courante ou naviguer vers un autre module.
 */
export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="glass-card w-full max-w-lg p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-status-urgent-bg text-status-urgent-fg">
          <FiAlertTriangle className="h-6 w-6" />
        </div>
        <h1 className="mt-4 text-lg font-semibold text-foreground">
          Impossible d&apos;afficher cette page
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Une erreur inattendue est survenue pendant l&apos;affichage. Vos
          données enregistrées ne sont pas affectées.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Button onClick={reset}>
            <FiRefreshCw className="h-4 w-4" />
            Réessayer
          </Button>
          <Button
            variant="outline"
            onClick={() => window.location.reload()}
          >
            Recharger la page
          </Button>
        </div>
      </div>
    </div>
  );
}
