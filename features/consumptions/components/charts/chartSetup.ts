'use client';

import { useSyncExternalStore } from 'react';
import { formatDate } from '@/lib/utils/format';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler
);

export interface ConsumptionTheme {
  secondary: string;
  tertiary: string;
  primary: string;
  muted: string;
  grid: string;
  tick: string;
  border: string;
  withAlpha: (color: string, alpha: number) => string;
}

export function applyAlpha(color: string, alpha: number): string {
  if (color.startsWith('hsl(') && !color.includes('/')) {
    return color.replace(/\)$/, ` / ${alpha})`);
  }
  return color;
}

const FALLBACK_THEME: ConsumptionTheme = {
  secondary: 'hsl(220 100% 50%)',
  tertiary: 'hsl(196 100% 50%)',
  primary: 'hsl(220 64% 15%)',
  muted: 'hsl(215 16% 47%)',
  grid: 'rgba(100 116 139 / 0.25)',
  tick: 'hsl(215 16% 47%)',
  border: 'hsl(214 20% 80%)',
  withAlpha: applyAlpha,
};

let themeCache: { key: string; theme: ConsumptionTheme } | null = null;

function readCssVar(name: string, fallback: string): string {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return value || fallback;
}

function getTheme(): ConsumptionTheme {
  const root = document.documentElement;
  const key = root.className + (root.dataset.theme ?? '');
  if (themeCache && themeCache.key === key) return themeCache.theme;

  const border = readCssVar('--border-color', FALLBACK_THEME.border);
  const theme: ConsumptionTheme = {
    secondary: readCssVar('--secondary', FALLBACK_THEME.secondary),
    tertiary: readCssVar('--tertiary', FALLBACK_THEME.tertiary),
    primary: readCssVar('--primary', FALLBACK_THEME.primary),
    muted: readCssVar('--muted-foreground', FALLBACK_THEME.muted),
    grid: applyAlpha(border, 0.35),
    tick: readCssVar('--muted-foreground', FALLBACK_THEME.tick),
    border,
    withAlpha: applyAlpha,
  };
  themeCache = { key, theme };
  return theme;
}

function subscribeTheme(callback: () => void): () => void {
  const root = document.documentElement;
  const observer = new MutationObserver(() => {
    callback();
  });
  observer.observe(root, { attributes: true, attributeFilter: ['class', 'data-theme'] });
  return () => observer.disconnect();
}

export function useConsumptionTheme(): ConsumptionTheme {
  return useSyncExternalStore(subscribeTheme, getTheme, () => FALLBACK_THEME);
}

/** Étiquette de mois (axe des graphiques) : `MM/AA`. */
export function monthLabel(dateStr: string): string {
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return '—';

  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = String(date.getFullYear()).slice(-2);

  return `${month}/${year}`;
}

/** Période de consommation, au format de date de l'utilisateur. */
export function periodLabel(periodStart: string, periodEnd: string): string {
  return `${formatDate(periodStart)} → ${formatDate(periodEnd)}`;
}