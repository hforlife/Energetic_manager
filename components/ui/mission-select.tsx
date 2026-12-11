'use client';

import * as React from 'react';
import { FiChevronDown, FiCheck, FiSearch } from 'react-icons/fi';
import { cn } from '@/lib/utils/cn';

export interface MissionOption {
  id: string;
  mission_number: string;
}

interface MissionSelectProps {
  value: string;
  onValueChange: (value: string) => void;
  options: MissionOption[];
  placeholder?: string;
  error?: boolean;
  className?: string;
}

export function MissionSelect({
  value,
  onValueChange,
  options,
  placeholder = 'Rechercher une mission...',
  error,
  className,
}: MissionSelectProps) {
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState('');
  const containerRef = React.useRef<HTMLDivElement>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const selected = options.find((o) => o.id === value);
  const buttonLabel = selected?.mission_number ?? '';

  const filtered = options.filter((option) => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return option.mission_number.toLowerCase().includes(q);
  });

  React.useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleToggle = () => {
    const next = !open;
    setOpen(next);
    if (next) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  };

  return (
    <div ref={containerRef} className="relative w-full">
      <button
        type="button"
        onClick={handleToggle}
        className={cn(
          'flex h-11 w-full items-center justify-between gap-2 rounded-xl bg-muted px-4 py-2.5 text-sm text-foreground border border-transparent',
          'focus:bg-card focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/30 transition-all',
          open && 'bg-card border-ring',
          error && 'border-status-urgent-fg',
          className
        )}
      >
        <span className={cn('truncate', !buttonLabel && 'text-muted-foreground')}>
          {buttonLabel || placeholder}
        </span>
        <FiChevronDown
          className={cn(
            'h-4 w-4 shrink-0 text-muted-foreground transition-transform',
            open && 'rotate-180'
          )}
        />
      </button>

      {open && (
        <div className="absolute z-50 mt-1 w-full overflow-hidden rounded-xl border border-border-custom bg-card/90 text-card-foreground shadow-xl backdrop-blur-xl animate-in">
          <div className="border-b border-border-custom p-2">
            <div className="relative">
              <FiSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Rechercher par n° de mission..."
                className="input-base h-10 w-full pl-9"
              />
            </div>
          </div>
          <div className="max-h-60 overflow-auto p-1">
            {filtered.length === 0 && (
              <div className="px-3 py-2 text-sm text-muted-foreground">
                Aucune mission trouvée
              </div>
            )}
            {filtered.map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => {
                  onValueChange(option.id);
                  setOpen(false);
                }}
                className={cn(
                  'relative flex w-full items-center rounded-lg py-2 pl-8 pr-2 text-sm text-left',
                  'transition-colors hover:bg-secondary/10 hover:text-secondary',
                  option.id === value && 'font-semibold text-secondary'
                )}
              >
                <span className="absolute left-2 flex h-3.5 w-3.5 items-center justify-center">
                  {option.id === value && <FiCheck className="h-4 w-4" />}
                </span>
                <span className="font-mono text-xs">{option.mission_number}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
