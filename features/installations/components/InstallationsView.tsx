'use client';

import { FiHome } from 'react-icons/fi';
import { InstallationTable } from './InstallationTable';

export function InstallationsView() {
  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl shrink-0 bg-secondary/10 text-secondary">
          <FiHome className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-xl font-semibold text-foreground">Installations</h1>
          <p className="text-sm text-muted-foreground">
            Gestion des installations chez les abonnés
          </p>
        </div>
      </div>

      <InstallationTable />
    </div>
  );
}