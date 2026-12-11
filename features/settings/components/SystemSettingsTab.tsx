'use client';

import * as React from 'react';
import {
  FiAlertCircle,
  FiCheckCircle,
  FiRefreshCw,
  FiSave,
  FiSettings,
} from 'react-icons/fi';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { useSettingsStore } from '../store/settings.store';
import {
  SETTING_GROUP_LABELS,
  SETTING_GROUP_ORDER,
} from '../types/setting.types';
import type { Setting } from '../types/setting.types';
import type { ApiError } from '@/lib/api/client';
import { ConfirmResetDialog } from './ConfirmResetDialog';

/** Valeurs du formulaire : les nombres sont gardés en texte le temps de la saisie. */
type FormValue = string | boolean;
type FormValues = Record<string, FormValue>;

function toFormValue(setting: Setting): FormValue {
  if (setting.type === 'boolean') return Boolean(setting.value);
  if (setting.value === null || setting.value === undefined) return '';

  return String(setting.value);
}

/** Convertit une valeur de formulaire en valeur attendue par l'API. */
function toApiValue(setting: Setting, value: FormValue): unknown {
  if (setting.type === 'boolean') return Boolean(value);

  const raw = String(value).trim();

  if (setting.type === 'integer') {
    const parsed = Number.parseInt(raw, 10);
    return Number.isNaN(parsed) ? raw : parsed;
  }

  if (setting.type === 'decimal') {
    const parsed = Number.parseFloat(raw);
    return Number.isNaN(parsed) ? raw : parsed;
  }

  return raw;
}

export function SystemSettingsTab() {
  const settings = useSettingsStore((s) => s.settings);
  const settingsLoading = useSettingsStore((s) => s.settingsLoading);
  const fetchSettings = useSettingsStore((s) => s.fetchSettings);
  const updateSettings = useSettingsStore((s) => s.updateSettings);
  const resetSettings = useSettingsStore((s) => s.resetSettings);

  const [values, setValues] = React.useState<FormValues>({});
  const [loadedSettings, setLoadedSettings] = React.useState<Setting[] | null>(
    null
  );
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string>>(
    {}
  );
  const [error, setError] = React.useState<string | null>(null);
  const [success, setSuccess] = React.useState<string | null>(null);
  const [isSaving, setIsSaving] = React.useState(false);
  const [isResetting, setIsResetting] = React.useState(false);
  const [showResetDialog, setShowResetDialog] = React.useState(false);

  React.useEffect(() => {
    if (settings.length === 0) {
      fetchSettings().catch(() => undefined);
    }
  }, [settings.length, fetchSettings]);

  // Le formulaire est reconstruit à chaque nouvelle version des paramètres
  // renvoyée par le serveur (chargement, enregistrement, réinitialisation).
  if (settings !== loadedSettings) {
    setLoadedSettings(settings);
    setValues(
      Object.fromEntries(
        settings.map((setting) => [setting.key, toFormValue(setting)])
      )
    );
    setFieldErrors({});
  }

  const groupedSettings = React.useMemo(() => {
    const groups = new Map<string, Setting[]>();

    settings.forEach((setting) => {
      const group = groups.get(setting.group) ?? [];
      group.push(setting);
      groups.set(setting.group, group);
    });

    const ordered = SETTING_GROUP_ORDER.filter((group) => groups.has(group)).map(
      (group) => ({ group, items: groups.get(group) ?? [] })
    );

    // Un groupe inconnu (ajouté côté serveur) reste visible en fin de liste.
    groups.forEach((items, group) => {
      if (!SETTING_GROUP_ORDER.includes(group)) {
        ordered.push({ group, items });
      }
    });

    return ordered;
  }, [settings]);

  const setValue = (key: string, value: FormValue) => {
    setValues((current) => ({ ...current, [key]: value }));
    setFieldErrors((current) => {
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
    setError(null);
    setSuccess(null);
  };

  const validate = (): boolean => {
    const errors: Record<string, string> = {};

    settings.forEach((setting) => {
      if (setting.type !== 'string' && setting.type !== 'text') return;

      const value = String(values[setting.key] ?? '').trim();
      if (!value) {
        errors[setting.key] = 'Ce champ est obligatoire.';
      }
    });

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSave = async () => {
    setError(null);
    setSuccess(null);

    if (!validate()) return;

    const payload = Object.fromEntries(
      settings.map((setting) => [
        setting.key,
        toApiValue(setting, values[setting.key] ?? toFormValue(setting)),
      ])
    );

    setIsSaving(true);
    try {
      await updateSettings(payload);
      setSuccess('Paramètres enregistrés.');
    } catch (caught) {
      const apiError = caught as ApiError;
      setError(apiError.message);

      Object.entries(apiError.fieldErrors ?? {}).forEach(([key, messages]) => {
        if (messages?.length) {
          setFieldErrors((current) => ({ ...current, [key]: messages[0] }));
        }
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = async () => {
    setError(null);
    setSuccess(null);
    setIsResetting(true);

    try {
      await resetSettings();
      setShowResetDialog(false);
      setFieldErrors({});
      setSuccess('Paramètres réinitialisés.');
    } catch (caught) {
      setError((caught as ApiError).message);
      setShowResetDialog(false);
    } finally {
      setIsResetting(false);
    }
  };

  if (settingsLoading && settings.length === 0) {
    return (
      <div className="space-y-5">
        {[1, 2].map((block) => (
          <div key={block} className="glass-card space-y-3">
            <div className="h-5 w-40 animate-pulse rounded-lg bg-muted/50" />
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

      {groupedSettings.map(({ group, items }) => (
        <section key={group} className="glass-card space-y-4">
          <header className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-secondary/10 text-secondary">
              <FiSettings className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-base font-semibold text-foreground">
                {SETTING_GROUP_LABELS[group] ?? group}
              </h2>
              <p className="text-xs text-muted-foreground">
                {items.length} paramètre{items.length > 1 ? 's' : ''} dans ce
                groupe.
              </p>
            </div>
          </header>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {items.map((setting) => {
              const value = values[setting.key];
              const fieldError = fieldErrors[setting.key];

              return (
                <div key={setting.key} className="space-y-1.5">
                  <label className="text-sm font-medium text-foreground">
                    {setting.label}
                  </label>

                  {setting.type === 'boolean' && (
                    <div className="flex h-11 items-center">
                      <Switch
                        checked={Boolean(value)}
                        onCheckedChange={(checked) =>
                          setValue(setting.key, checked)
                        }
                        aria-label={setting.label}
                      />
                    </div>
                  )}

                  {setting.type === 'enum' && (
                    <Select
                      value={String(value ?? '')}
                      onValueChange={(next) => setValue(setting.key, next)}
                      options={(setting.options ?? []).map((option) => ({
                        value: option.value,
                        label: option.label,
                      }))}
                      error={Boolean(fieldError)}
                    />
                  )}

                  {setting.type === 'text' && (
                    <Textarea
                      value={String(value ?? '')}
                      onChange={(event) =>
                        setValue(setting.key, event.target.value)
                      }
                      error={Boolean(fieldError)}
                    />
                  )}

                  {(setting.type === 'string' ||
                    setting.type === 'integer' ||
                    setting.type === 'decimal') && (
                    <Input
                      type={
                        setting.type === 'string' ? 'text' : 'number'
                      }
                      step={
                        setting.type === 'decimal'
                          ? 'any'
                          : setting.type === 'integer'
                            ? '1'
                            : undefined
                      }
                      value={String(value ?? '')}
                      onChange={(event) =>
                        setValue(setting.key, event.target.value)
                      }
                      error={Boolean(fieldError)}
                    />
                  )}

                  {fieldError && (
                    <p className="text-xs text-status-urgent-fg">{fieldError}</p>
                  )}

                  {setting.description && !fieldError && (
                    <p className="text-xs text-muted-foreground">
                      {setting.description}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      ))}

      {groupedSettings.length === 0 && (
        <div className="glass-card">
          <p className="text-sm text-muted-foreground">
            Aucun paramètre système disponible.
          </p>
        </div>
      )}

      <div className="glass-card flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-muted-foreground">
          Les paramètres système s&apos;appliquent à toute la plateforme.
        </p>
        <div className="flex flex-wrap justify-end gap-3">
          <Button
            variant="outline"
            onClick={() => setShowResetDialog(true)}
            disabled={isSaving || isResetting || settings.length === 0}
          >
            <FiRefreshCw className="h-4 w-4" />
            Réinitialiser
          </Button>
          <Button
            onClick={handleSave}
            isLoading={isSaving}
            disabled={settings.length === 0}
          >
            <FiSave className="h-4 w-4" />
            Enregistrer
          </Button>
        </div>
      </div>

      {showResetDialog && (
        <ConfirmResetDialog
          title="Réinitialiser les paramètres ?"
          message="Tous les paramètres système reprendront leur valeur par défaut. Cette action est immédiate."
          confirmLabel="Réinitialiser"
          isLoading={isResetting}
          onConfirm={handleReset}
          onCancel={() => setShowResetDialog(false)}
        />
      )}
    </div>
  );
}
