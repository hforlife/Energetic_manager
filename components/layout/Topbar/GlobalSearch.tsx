'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { FiCornerDownLeft, FiSearch } from 'react-icons/fi';
import { Input } from '@/components/ui/input';
import { Icon } from '@/components/ui/icon';
import { sidebarNavItems } from '@/config/navigation';
import type { SidebarNavItem } from '@/components/layout/Sidebar/Sidebar.types';
import { hasPermission, useAuthStore } from '@/features/auth/store/auth.store';
import { cn } from '@/lib/utils/cn';

interface GlobalSearchProps {
  placeholder?: string;
}

/**
 * Normalise une chaîne pour une recherche insensible à la casse et aux
 * accents (« reclaim » trouve « Réclamation »).
 */
function normalize(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

/**
 * Recherche globale de la barre supérieure.
 *
 * Filtre les modules accessibles à l'utilisateur et permet d'y naviguer
 * directement (clic ou clavier : ↑ ↓, Entrée, Échap).
 */
export function GlobalSearch({
  placeholder = 'Rechercher un module...',
}: GlobalSearchProps) {
  const router = useRouter();
  const currentUser = useAuthStore((s) => s.currentUser);

  const [query, setQuery] = React.useState('');
  const [isOpen, setIsOpen] = React.useState(false);
  const [activeIndex, setActiveIndex] = React.useState(0);

  const containerRef = React.useRef<HTMLDivElement>(null);

  const items = React.useMemo(
    () =>
      sidebarNavItems.filter(
        (item) => !item.permission || hasPermission(currentUser, item.permission)
      ),
    [currentUser]
  );

  const results = React.useMemo(() => {
    const needle = normalize(query.trim());
    if (!needle) return items;
    return items.filter((item) => normalize(item.label).includes(needle));
  }, [items, query]);

  // L'index actif est borné à la liste courante : il ne dépend pas d'un
  // effet, il est simplement recalculé au rendu.
  const active = results.length === 0 ? 0 : Math.min(activeIndex, results.length - 1);

  // Fermeture au clic extérieur.
  React.useEffect(() => {
    function handlePointerDown(event: MouseEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handlePointerDown);
    return () => document.removeEventListener('mousedown', handlePointerDown);
  }, []);

  const goTo = (item: SidebarNavItem) => {
    setQuery('');
    setIsOpen(false);
    setActiveIndex(0);
    router.push(item.href);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setIsOpen(true);
      setActiveIndex((index) => Math.min(index + 1, Math.max(results.length - 1, 0)));
      return;
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((index) => Math.max(index - 1, 0));
      return;
    }

    if (event.key === 'Enter') {
      event.preventDefault();
      const item = results[active];
      if (item) goTo(item);
      return;
    }

    if (event.key === 'Escape') {
      setIsOpen(false);
    }
  };

  const showList = isOpen && results.length > 0;

  return (
    <div ref={containerRef} className="relative w-full max-w-sm">
      <Input
        leftIcon={FiSearch}
        className="h-9"
        placeholder={placeholder}
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setIsOpen(true);
          setActiveIndex(0);
        }}
        onFocus={() => setIsOpen(true)}
        onKeyDown={handleKeyDown}
        role="combobox"
        aria-expanded={showList}
        aria-controls="global-search-results"
        aria-label="Recherche globale"
        autoComplete="off"
      />

      {showList && (
        <div
          id="global-search-results"
          role="listbox"
          className="glass-modal absolute left-0 right-0 top-full z-50 mt-2 max-h-80 overflow-y-auto p-1.5"
        >
          {results.map((item, index) => (
            <button
              key={item.href}
              type="button"
              role="option"
              aria-selected={index === active}
              onMouseEnter={() => setActiveIndex(index)}
              onClick={() => goTo(item)}
              className={cn(
                'flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm transition-colors',
                index === active
                  ? 'bg-secondary/10 text-foreground'
                  : 'text-muted-foreground hover:bg-muted/50'
              )}
            >
              <Icon icon={item.icon} size={16} className="shrink-0" />
              <span className="min-w-0 flex-1 truncate font-medium">{item.label}</span>
              {item.section && (
                <span className="shrink-0 text-xs text-muted-foreground">
                  {item.section}
                </span>
              )}
              {index === active && (
                <FiCornerDownLeft className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
              )}
            </button>
          ))}
        </div>
      )}

      {isOpen && results.length === 0 && (
        <div className="glass-modal absolute left-0 right-0 top-full z-50 mt-2 p-3 text-sm text-muted-foreground">
          Aucun module ne correspond à « {query.trim()} ».
        </div>
      )}
    </div>
  );
}
