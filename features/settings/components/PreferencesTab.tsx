'use client';

import * as React from 'react';
import {
  FiAlertCircle,
  FiBell,
  FiCheckCircle,
  FiRefreshCw,
  FiSave,
  FiSliders,
} from 'react-icons/fi';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { useTheme } from '@/components/theme-provider';
import { useSettingsStore } from '../store/settings.store';
import { PREFERENCE_KEYS } from '../types/preference.types';
import type { UserPreference } from '../types';
import type { ApiError } from '@/lib/api/client';
import { ConfirmResetDialog } from './ConfirmResetDialog';

/** Valeur « non définie » : la préférence suit le paramètre système. */
const SYSTEM_DEFAULT = '__system__';

type Theme = 'light' | 'dark' | 'system';

function isTheme(value: unknown): value is Theme {
  return value === 'light' || value === 'dark' || value === 'system';
}

export function PreferencesTab() {
  const { previewTheme } = useTheme();

  const preferences = useSettingsStore((s) => s.preferences);
  const preferencesLoading = useSettingsStore((s) => s.preferencesLoading);
  const fetchPreferences = useSettingsStore((s) => s.fetchPreferences);
  const updatePreferences = useSettingsStore((s) => s.updatePreferences);
  const resetPreferences = useSettingsStore((s) => s.resetPreferences);

  const [values, setValues] = React.useState<Record<string, unknown>>({});
  const [loadedPreferences, setLoadedPreferences] =
    React.useState<UserPreference[] | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [success, setSuccess] = React.useState<string | null>(null);
  const [isSaving, setIsSaving] = React.useState(false);
  const [isResetting, setIsResetting] = React.useState(false);
  const [showResetDialog, setShowResetDialog] = React.useState(false);

  React.useEffect(() => {
    if (preferences.length === 0) {
      fetchPreferences().catch(() => undefined);
    }
  }, [preferences.length, fetchPreferences]);

  // Le store est la source de vérité : le formulaire est reconstruit à
  // chaque nouvelle version des préférences (chargement, enregistrement,
  // réinitialisation).
  if (preferences !== loadedPreferences) {
    setLoadedPreferences(preferences);
    setValues(
      Object.fromEntries(
        preferences.map((preference) => [preference.key, preference.value])
      )
    );
  }

  const displayPreferences = preferences.filter(
    (preference) => preference.type === 'enum'
  );
  const channelPreferences = preferences.filter(
    (preference) => preference.type === 'boolean'
  );

  const handleSelectChange = (key: string, value: string) => {
    if (key === PREFERENCE_KEYS.THEME && isTheme(value)) {
      // Le thème s'applique immédiatement ; il est conservé avec les autres
      // préférences au clic sur « Enregistrer ».
      previewTheme(value);
    }

    setValues((current) => ({
      ...current,
      [key]: value === SYSTEM_DEFAULT ? null : value,
    }));
    setError(null);
    setSuccess(null);
  };

  const handleToggle = (key: string, checked: boolean) => {
    setValues((current) => ({ ...current, [key]: checked }));
    setError(null);
    setSuccess(null);
  };

  const handleSave = async () => {
    setError(null);
    setSuccess(null);
    setIsSaving(true);

    try {
      await updatePreferences(values);
      setSuccess('Préférences enregistrées.');
    } catch (caught) {
      setError((caught as ApiError).message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = async () => {
    setError(null);
    setSuccess(null);
    setIsResetting(true);

    try {
      await resetPreferences();
      setShowResetDialog(false);
      setSuccess('Préférences réinitialisées.');
    } catch (caught) {
      setError((caught as ApiError).message);
      setShowResetDialog(false);
    } finally {
      setIsResetting(false);
    }
  };

  if (preferencesLoading && preferences.length === 0) {
    return (
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {[1, 2].map((column) => (
          <div key={column} className="glass-card space-y-3">
            {[1, 2, 3].map((line) => (
              <div key={line} className="h-12 animate-pulse rounded-xl bg-muted/50" />
            ))}
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {error && (
        <p className="flex items-start gap-2 rounded-xl border border-danger/30 bg-status-urgent-bg px-3 py-2 text-xs text-status-urgent-fg">
          <FiAlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          {error}
        </p>
      )}

      {success && (
        <p className="flex items-start gap-2 rounded-xl border border-success/30 bg-status-success-bg px-3 py-2 text-xs text-status-success-fg">
          <FiCheckCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          {success}
        </p>
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* --------------------------------------------- Affichage --- */}
        <section className="glass-card space-y-4">
          <header className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-secondary/10 text-secondary">
              <FiSliders className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-base font-semibold text-foreground">
                Affichage de l&apos;interface
              </h2>
              <p className="text-xs text-muted-foreground">
                Ces réglages s&apos;appliquent immédiatement sur cet appareil.
              </p>
            </div>
          </header>

          <div className="space-y-4">
            {displayPreferences.map((preference) => {
              const rawValue = values[preference.key];
              const isThemePreference = preference.key === PREFERENCE_KEYS.THEME;
              const selected =
                rawValue === null || rawValue === undefined
                  ? SYSTEM_DEFAULT
                  : String(rawValue);

              const options = [
                ...(preference.options ?? []).map((option) => ({
                  value: option.value,
                  label: option.label,
                })),
              ];

              // Une préférence sans valeur propre suit le paramètre système.
              if (!isThemePreference) {
                options.push({
                  value: SYSTEM_DEFAULT,
                  label: 'Paramètre système',
                });
              }

              return (
                <div key={preference.key} className="space-y-1.5">
                  <label className="text-sm font-medium text-foreground">
                    {preference.label}
                  </label>
                  <Select
                    value={selected}
                    onValueChange={(value) =>
                      handleSelectChange(preference.key, value)
                    }
                    options={options}
                  />
                  {preference.description && (
                    <p className="text-xs text-muted-foreground">
                      {preference.description}
                    </p>
                  )}
                </div>
              );
            })}

            {displayPreferences.length === 0 && (
              <p className="text-sm text-muted-foreground">
                Aucune préférence d&apos;affichage disponible.
              </p>
            )}
          </div>
        </section>

        {/* ------------------------------------------ Notifications --- */}
        <section className="glass-card space-y-4">
          <header className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-status-warning-bg text-status-warning-fg">
              <FiBell className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-base font-semibold text-foreground">
                Notifications
              </h2>
              <p className="text-xs text-muted-foreground">
                Les canaux désactivés ne sont plus utilisés pour vous notifier.
              </p>
            </div>
          </header>

          <div className="space-y-1">
            {channelPreferences.map((preference) => (
              <div
                key={preference.key}
                className="flex items-start justify-between gap-4 rounded-xl px-2 py-3 transition-colors hover:bg-muted/40"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-foreground">
                    {preference.label}
                  </p>
                  {preference.description && (
                    <p className="text-xs text-muted-foreground">
                      {preference.description}
                    </p>
                  )}
                </div>
                <Switch
                  checked={Boolean(values[preference.key])}
                  onCheckedChange={(checked) =>
                    handleToggle(preference.key, checked)
                  }
                  aria-label={preference.label}
                />
              </div>
            ))}

            {channelPreferences.length === 0 && (
              <p className="text-sm text-muted-foreground">
                Aucune préférence de notification disponible.
              </p>
            )}
          </div>
        </section>
      </div>

      {/* ---------------------------------------------------- Actions --- */}
      <div className="glass-card flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-muted-foreground">
          Les préférences sont enregistrées sur votre compte et suivent vos
          prochaines sessions.
        </p>
        <div className="flex flex-wrap justify-end gap-3">
          <Button
            variant="outline"
            onClick={() => setShowResetDialog(true)}
            disabled={isSaving || isResetting}
          >
            <FiRefreshCw className="h-4 w-4" />
            Réinitialiser
          </Button>
          <Button
            onClick={handleSave}
            isLoading={isSaving}
            disabled={preferences.length === 0}
          >
            <FiSave className="h-4 w-4" />
            Enregistrer
          </Button>
        </div>
      </div>

      {showResetDialog && (
        <ConfirmResetDialog
          title="Réinitialiser les préférences ?"
          message="Vos préférences d'affichage et de notification reprendront leur valeur par défaut. Cette action est immédiate."
          confirmLabel="Réinitialiser"
          isLoading={isResetting}
          onConfirm={handleReset}
          onCancel={() => setShowResetDialog(false)}
        />
      )}
    </div>
  );
}
