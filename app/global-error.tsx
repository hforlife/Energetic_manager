'use client';

import { useEffect } from 'react';

/**
 * Filet de sécurité global.
 *
 * Une erreur de réconciliation DOM (nœud déplacé ou supprimé par une
 * extension du navigateur, par exemple) démonte toute l'application.
 * Ce garde-fou évite l'écran blanc et propose de recharger la page.
 *
 * Le rendu utilise des styles en ligne : `global-error` remplace le layout
 * racine, donc les feuilles de style importées par celui-ci peuvent ne pas
 * être disponibles.
 */
export default function GlobalError({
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
    <html lang="fr">
      <body
        style={{
          margin: 0,
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 24,
          background: '#f5f7fa',
          color: '#0f172a',
          fontFamily:
            'system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
        }}
      >
        <main
          style={{
            width: '100%',
            maxWidth: 480,
            padding: 32,
            borderRadius: 16,
            background: '#ffffff',
            boxShadow: '0 12px 40px rgba(15, 23, 42, 0.12)',
            textAlign: 'center',
          }}
        >
          <p style={{ margin: 0, fontSize: 48, lineHeight: 1 }} aria-hidden>
            ⚠️
          </p>
          <h1 style={{ margin: '16px 0 8px', fontSize: 20 }}>
            Une erreur inattendue est survenue
          </h1>
          <p style={{ margin: 0, fontSize: 14, color: '#475569' }}>
            L&apos;application n&apos;a pas pu continuer. Rechargez la page pour
            reprendre votre travail.
          </p>
          <div
            style={{
              marginTop: 24,
              display: 'flex',
              gap: 12,
              justifyContent: 'center',
              flexWrap: 'wrap',
            }}
          >
            <button
              type="button"
              onClick={reset}
              style={{
                cursor: 'pointer',
                border: 0,
                borderRadius: 10,
                padding: '10px 18px',
                background: '#0054a6',
                color: '#ffffff',
                fontSize: 14,
                fontWeight: 600,
              }}
            >
              Réessayer
            </button>
            <button
              type="button"
              onClick={() => window.location.reload()}
              style={{
                cursor: 'pointer',
                borderRadius: 10,
                padding: '10px 18px',
                background: 'transparent',
                color: '#0054a6',
                border: '1px solid #0054a6',
                fontSize: 14,
                fontWeight: 600,
              }}
            >
              Recharger la page
            </button>
          </div>
        </main>
      </body>
    </html>
  );
}
