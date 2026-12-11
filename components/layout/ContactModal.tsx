'use client';

import * as React from 'react';
import {
  FiMail,
  FiMapPin,
  FiPhone,
  FiX,
} from 'react-icons/fi';
import { Button } from '@/components/ui/button';
import { useSettingsStore } from '@/features/settings/store/settings.store';
import {
  SETTING_KEYS,
  getSettingString,
} from '@/features/settings/types/setting.types';

interface ContactModalProps {
  onClose: () => void;
}

/**
 * Fiche de contact de l'organisme.
 *
 * Les coordonnées proviennent des paramètres publics
 * (`organization.*`), modifiables dans Paramètres → Système.
 */
export function ContactModal({ onClose }: ContactModalProps) {
  const publicSettings = useSettingsStore((s) => s.publicSettings);

  const appName = getSettingString(
    publicSettings,
    SETTING_KEYS.APP_NAME,
    'PGI-EDM'
  );
  const organizationName = getSettingString(
    publicSettings,
    SETTING_KEYS.ORGANIZATION_NAME,
    'EDM'
  );
  const email = getSettingString(
    publicSettings,
    SETTING_KEYS.ORGANIZATION_EMAIL
  );
  const phone = getSettingString(
    publicSettings,
    SETTING_KEYS.ORGANIZATION_PHONE
  );
  const address = getSettingString(
    publicSettings,
    SETTING_KEYS.ORGANIZATION_ADDRESS
  );

  React.useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose();
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="glass-modal w-full max-w-sm space-y-4 p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-semibold text-foreground">Contact</h3>
            <p className="text-xs text-muted-foreground">
              {organizationName} — {appName}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="text-muted-foreground transition-colors hover:text-foreground"
          >
            <FiX className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-2">
          {email && (
            <a
              href={`mailto:${email}`}
              className="flex items-center gap-3 rounded-xl bg-muted/40 px-3 py-2.5 text-sm text-foreground transition-colors hover:bg-muted"
            >
              <FiMail className="h-4 w-4 shrink-0 text-secondary" />
              <span className="truncate">{email}</span>
            </a>
          )}

          {phone && (
            <a
              href={`tel:${phone.replace(/\s+/g, '')}`}
              className="flex items-center gap-3 rounded-xl bg-muted/40 px-3 py-2.5 text-sm text-foreground transition-colors hover:bg-muted"
            >
              <FiPhone className="h-4 w-4 shrink-0 text-secondary" />
              <span className="truncate">{phone}</span>
            </a>
          )}

          {address && (
            <div className="flex items-center gap-3 rounded-xl bg-muted/40 px-3 py-2.5 text-sm text-foreground">
              <FiMapPin className="h-4 w-4 shrink-0 text-secondary" />
              <span className="truncate">{address}</span>
            </div>
          )}

          {!email && !phone && !address && (
            <p className="text-sm text-muted-foreground">
              Aucune coordonnée de contact n&apos;est renseignée.
            </p>
          )}
        </div>

        <div className="flex justify-end pt-1">
          <Button variant="outline" onClick={onClose}>
            Fermer
          </Button>
        </div>
      </div>
    </div>
  );
}
