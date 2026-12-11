import Link from 'next/link';
import { FiHome } from 'react-icons/fi';

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="glass-card w-full max-w-md p-8 text-center">
        <p className="text-7xl font-black tracking-tight text-secondary/20">404</p>
        <h1 className="mt-3 text-xl font-semibold text-foreground">Page introuvable</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          La page que vous recherchez n&apos;existe pas ou n&apos;est plus disponible.
        </p>
        <Link
          href="/"
          className="btn-primary mt-6 inline-flex items-center gap-2"
        >
          <FiHome className="h-4 w-4" />
          Retour à l&apos;accueil
        </Link>
      </div>
    </div>
  );
}