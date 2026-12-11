'use client';

import type { CSSProperties } from 'react';
import type { RechartsTheme } from './rechartsTheme';

export function tooltipContentStyle(theme: RechartsTheme): CSSProperties {
  return {
    background: theme.withAlpha(theme.primary, 0.95),
    border: `1px solid ${theme.border}`,
    borderRadius: 10,
    fontSize: 12,
    color: theme.tick,
  };
}

export function tooltipLabelStyle(theme: RechartsTheme): CSSProperties {
  return { color: theme.tick, fontWeight: 600 };
}

export function chartPalette(theme: RechartsTheme): string[] {
  return [theme.secondary, theme.tertiary, theme.muted, theme.border, theme.primary];
}