'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  useSettingsStore,
  getPreferenceValue,
} from '@/features/settings/store';
import { PREFERENCE_KEYS } from '@/features/settings/types/preference.types';

type Theme = 'light' | 'dark' | 'system';

interface ThemeContextValue {
  theme: Theme;
  /** Applique le thème et l'enregistre sur le compte de l'utilisateur. */
  setTheme: (t: Theme) => void;
  /**
   * Applique le thème sans l'enregistrer (retour immédiat dans l'interface).
   * La valeur est persistée par le formulaire de préférences.
   */
  previewTheme: (t: Theme) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function getSystemTheme(): 'light' | 'dark' {
  if (typeof window === 'undefined') return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function applyTheme(theme: Theme) {
  const root = document.documentElement;
  const resolved = theme === 'system' ? getSystemTheme() : theme;
  root.classList.toggle('dark', resolved === 'dark');
}

function isTheme(value: unknown): value is Theme {
  return value === 'light' || value === 'dark' || value === 'system';
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  // Valeur initiale : le localStorage évite un clignotement au chargement.
  // Elle est ensuite remplacée par la préférence enregistrée sur le compte.
  const [theme, setThemeState] = useState<Theme>(() => {
    if (typeof window === 'undefined') return 'system';
    const stored = localStorage.getItem('theme');
    return isTheme(stored) ? stored : 'system';
  });

  // Préférence « theme » de l'utilisateur (source de vérité côté serveur).
  const storedTheme = useSettingsStore((s) =>
    getPreferenceValue(s.preferences, PREFERENCE_KEYS.THEME)
  );
  const [lastStoredTheme, setLastStoredTheme] = useState<unknown>(storedTheme);

  // Synchronisation avec la préférence enregistrée : le thème change dès
  // que le serveur l'a renvoyer (autre session, réinitialisation…).
  if (storedTheme !== lastStoredTheme) {
    setLastStoredTheme(storedTheme);
    if (isTheme(storedTheme)) setThemeState(storedTheme);
  }

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  useEffect(() => {
    if (theme !== 'system') return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = () => applyTheme('system');
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, [theme]);

  /**
   * Change le thème : application immédiate + conservation sur le compte
   * (la préférence `theme` est enregistrée côté serveur).
   */
  const setTheme = useCallback((t: Theme) => {
    setThemeState(t);
    localStorage.setItem('theme', t);
    applyTheme(t);

    useSettingsStore
      .getState()
      .updatePreferences({ [PREFERENCE_KEYS.THEME]: t })
      .catch(() => undefined);
  }, []);

  /** Applique le thème sans l'enregistrer (retour immédiat dans l'UI). */
  const previewTheme = useCallback((t: Theme) => {
    setThemeState(t);
    applyTheme(t);
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, previewTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}
