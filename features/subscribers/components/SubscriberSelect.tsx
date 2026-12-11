'use client';

import * as React from 'react';
import { FiChevronDown, FiCheck, FiSearch } from 'react-icons/fi';
import { cn } from '@/lib/utils/cn';
import { subscriberRepository } from '../repositories';
import type { SubscriberWithAddresses } from '../types/subscriber.types';

interface SubscriberOption {
  id: string;
  number: string;
  name: string;
  address?: string;
}

export interface SubscriberSelectProps {
  value: string;
  onValueChange: (value: string, label?: string) => void;
  selectedLabel?: string;
  placeholder?: string;
  disabled?: boolean;
  error?: boolean;
  className?: string;
  name?: string;
}

function toOption(subscriber: SubscriberWithAddresses): SubscriberOption {
  const primary = subscriber.addresses?.find((a) => a.is_primary);
  return {
    id: subscriber.id,
    number: subscriber.subscriber_number,
    name: `${subscriber.first_name} ${subscriber.last_name}`.trim(),
    address: primary?.address_line,
  };
}

function optionLabel(option: SubscriberOption | undefined): string {
  if (!option) return '';
  return `${option.number} — ${option.name}`;
}

export function SubscriberSelect({
  value,
  onValueChange,
  selectedLabel,
  placeholder = 'Rechercher un abonné...',
  disabled,
  error,
  className,
  name,
}: SubscriberSelectProps) {
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState('');
  const [options, setOptions] = React.useState<SubscriberOption[]>([]);
  const [loading, setLoading] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const selected = options.find((o) => o.id === value);
  const buttonLabel =
    (selected ? optionLabel(selected) : '') ||
    selectedLabel ||
    '';

  React.useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  React.useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => {
      let active = true;
      setLoading(true);
      subscriberRepository
        .list({ search: query.trim() || undefined, per_page: 50 })
        .then((res) => {
          if (!active) return;
          setOptions(res.data.map(toOption));
        })
        .catch(() => {
          if (active) setOptions([]);
        })
        .finally(() => {
          if (active) setLoading(false);
        });
      return () => { active = false; };
    }, 250);
    return () => clearTimeout(timer);
  }, [open, query]);

  const handleToggle = () => {
    if (disabled) return;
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
        name={name}
        disabled={disabled}
        onClick={handleToggle}
        className={cn(
          'flex h-11 w-full items-center justify-between gap-2 rounded-xl bg-muted border border-transparent px-4 py-2.5 text-sm text-foreground',
          'focus:bg-card focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/30',
          'disabled:cursor-not-allowed disabled:opacity-50 transition-all',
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
                placeholder="Rechercher par n°, nom..."
                className="input-base h-10 w-full pl-9"
              />
            </div>
          </div>
          <div className="max-h-60 overflow-auto p-1">
            {loading && (
              <div className="px-3 py-2 text-sm text-muted-foreground">
                Recherche en cours...
              </div>
            )}
            {!loading && options.length === 0 && (
              <div className="px-3 py-2 text-sm text-muted-foreground">
                Aucun abonné trouvé
              </div>
            )}
            {!loading && options.map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => {
                  onValueChange(option.id, optionLabel(option));
                  setOpen(false);
                }}
                className={cn(
                  'relative flex w-full flex-col items-start rounded-lg py-2 pl-8 pr-2 text-sm text-left',
                  'transition-colors hover:bg-secondary/10 hover:text-secondary',
                  option.id === value && 'font-semibold text-secondary'
                )}
              >
                <span className="absolute left-2 flex h-3.5 w-3.5 items-center justify-center">
                  {option.id === value && <FiCheck className="h-4 w-4" />}
                </span>
                <span className={cn(option.id === value && 'font-semibold')}>
                  {optionLabel(option)}
                </span>
                {option.address && (
                  <span className="truncate text-xs text-muted-foreground">
                    {option.address}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}