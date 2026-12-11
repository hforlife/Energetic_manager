'use client';

import * as React from 'react';
import { cn } from '@/lib/utils/cn';

interface TabsContextValue {
  value: string;
  setValue: (value: string) => void;
}

const TabsContext = React.createContext<TabsContextValue | null>(null);

function useTabsContext() {
  const ctx = React.useContext(TabsContext);
  if (!ctx) throw new Error('Tabs.* doit être utilisé dans <Tabs>');
  return ctx;
}

export interface TabsProps {
  defaultValue: string;
  value?: string;
  onValueChange?: (value: string) => void;
  children: React.ReactNode;
  className?: string;
}

export function Tabs({ defaultValue, value, onValueChange, children, className }: TabsProps) {
  const [internalValue, setInternalValue] = React.useState(defaultValue);
  const activeValue = value ?? internalValue;

  const setValue = (v: string) => {
    setInternalValue(v);
    onValueChange?.(v);
  };

  return (
    <TabsContext.Provider value={{ value: activeValue, setValue }}>
      <div className={className}>{children}</div>
    </TabsContext.Provider>
  );
}

export function TabsList({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        'inline-flex items-center gap-1 rounded-xl backdrop-blur-md bg-muted/60 dark:bg-white/[0.04] p-1 border border-white/15 dark:border-white/[0.06]',
        className
      )}
    >
      {children}
    </div>
  );
}

export function TabsTrigger({
  value,
  children,
  className,
}: {
  value: string;
  children: React.ReactNode;
  className?: string;
}) {
  const { value: activeValue, setValue } = useTabsContext();
  const isActive = activeValue === value;

  return (
    <button
      type="button"
      onClick={() => setValue(value)}
      className={cn(
        'px-4 py-2 rounded-lg text-sm font-medium transition-all',
        isActive
          ? 'backdrop-blur-md bg-white/70 dark:bg-white/10 text-secondary shadow-md border border-white/20 dark:border-white/10'
          : 'text-muted-foreground hover:text-foreground hover:bg-white/30 dark:hover:bg-white/[0.04]',
        className
      )}
    >
      {children}
    </button>
  );
}

export function TabsContent({
  value,
  children,
  className,
  keepMounted = false,
}: {
  value: string;
  children: React.ReactNode;
  className?: string;
  /**
   * Garde le contenu monté (masqué) au lieu de le démonter.
   *
   * Indispensable pour les onglets contenant des graphiques Chart.js : les
   * démonter/remonter laisse des références canvas périmées et casse le
   * commit React (« insertBefore ... is not a child of this node »).
   */
  keepMounted?: boolean;
}) {
  const { value: activeValue } = useTabsContext();
  const isActive = activeValue === value;

  if (!isActive && !keepMounted) return null;

  return (
    <div className={cn('mt-4', className)} hidden={!isActive}>
      {children}
    </div>
  );
}