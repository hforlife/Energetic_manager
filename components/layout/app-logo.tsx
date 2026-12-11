'use client';

import Image from 'next/image';
import { cn } from '@/lib/utils/cn';
import { useSettingsStore } from '@/features/settings/store/settings.store';
import {
  SETTING_KEYS,
  getSettingString,
} from '@/features/settings/types/setting.types';

interface AppLogoProps {
  className?: string;
  alt?: string;
}

/**
 * Logo de l'application.
 *
 * Le nom affiché vient du paramètre public `general.app_name` : il est
 * modifiable dans Paramètres → Système, sans redéploiement.
 */
export function AppLogo({ className, alt }: AppLogoProps) {
  const publicSettings = useSettingsStore((s) => s.publicSettings);

  const appName = getSettingString(
    publicSettings,
    SETTING_KEYS.APP_NAME,
    'PGI-EDM'
  );
  const organizationName = getSettingString(
    publicSettings,
    SETTING_KEYS.ORGANIZATION_NAME,
    'Énergie du Mali'
  );

  return (
    <div className={cn('flex w-full items-center gap-3', className)}>
      <div className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white shadow-md shadow-black/10 ring-1 ring-white/20">
        <Image
          src="/logo.png"
          alt={alt ?? appName}
          width={768}
          height={325}
          className="h-full w-full object-cover object-center"
          priority
        />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-bold leading-tight text-white">
          {appName}
        </p>
        <p className="truncate text-[10px] leading-tight text-white/60">
          {organizationName}
        </p>
      </div>
    </div>
  );
}
