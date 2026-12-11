'use client';

import * as React from 'react';
import { FiSettings, FiShield, FiSliders, FiUser } from 'react-icons/fi';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import { hasPermission, useAuthStore } from '@/features/auth/store/auth.store';
import { PreferencesTab } from './PreferencesTab';
import { ProfileTab } from './ProfileTab';
import { RolesTab } from './RolesTab';
import { SystemSettingsTab } from './SystemSettingsTab';

/**
 * Page « Paramètres ».
 *
 * Quatre onglets :
 * - Profil : informations personnelles et mot de passe (tous les agents) ;
 * - Préférences : réglages personnels d'affichage et de notification ;
 * - Système : configuration de la plateforme (réservé aux administrateurs,
 *   permission `settings.manage`) ;
 * - Rôles : gestion des rôles (nom + description). Les permissions ne sont
 *   jamais affichées dans le web : le backend les génère automatiquement
 *   dès que le rôle est créé, puis dès qu'un rôle est affecté à un
 *   utilisateur, ses droits sont effectifs.
 */
export function SettingsView() {
  const currentUser = useAuthStore((s) => s.currentUser);
  const canManageSystem = hasPermission(currentUser, 'settings.manage');

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-secondary/10 text-secondary">
          <FiSettings className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-xl font-semibold text-foreground">Paramètres</h1>
          <p className="text-sm text-muted-foreground">
            Profil, préférences d&apos;affichage et configuration de la plateforme
          </p>
        </div>
      </div>

      <Tabs defaultValue="profile" className="w-full">
        <TabsList className="flex-wrap justify-start h-auto min-h-10">
          <TabsTrigger value="profile">
            <span className="inline-flex items-center gap-2">
              <FiUser className="h-4 w-4" />
              Profil
            </span>
          </TabsTrigger>
          <TabsTrigger value="preferences">
            <span className="inline-flex items-center gap-2">
              <FiSliders className="h-4 w-4" />
              Préférences
            </span>
          </TabsTrigger>
          {canManageSystem && (
            <TabsTrigger value="system">
              <span className="inline-flex items-center gap-2">
                <FiSettings className="h-4 w-4" />
                Système
              </span>
            </TabsTrigger>
          )}
          {canManageSystem && (
            <TabsTrigger value="roles">
              <span className="inline-flex items-center gap-2">
                <FiShield className="h-4 w-4" />
                Rôles
              </span>
            </TabsTrigger>
          )}
        </TabsList>

        <TabsContent value="profile">
          <ProfileTab />
        </TabsContent>

        <TabsContent value="preferences">
          <PreferencesTab />
        </TabsContent>

        {canManageSystem && (
          <TabsContent value="system">
            <SystemSettingsTab />
          </TabsContent>
        )}

        {canManageSystem && (
          <TabsContent value="roles">
            <RolesTab />
          </TabsContent>
        )}
      </Tabs>
    </div>
  );
}
