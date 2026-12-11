'use client';

import * as React from 'react';
import { FiChevronDown, FiCheck } from 'react-icons/fi';
import { cn } from '@/lib/utils/cn';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps {
  value?: string;
  onValueChange?: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  disabled?: boolean;
  error?: boolean;
  className?: string;
  name?: string;
}

export function Select({
  value,
  onValueChange,
  options,
  placeholder = 'Sélectionner...',
  disabled,
  error,
  className,
  name,
}: SelectProps) {
  const [open, setOpen] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const selected = options.find((o) => o.value === value);

  return (
    <div ref={containerRef} className="relative w-full">
      <button
        type="button"
        name={name}
        disabled={disabled}
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          'flex h-11 w-full items-center justify-between rounded-xl bg-muted border border-transparent px-4 py-2.5 text-sm text-foreground',
          'focus:bg-card focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/30',
          'disabled:cursor-not-allowed disabled:opacity-50 transition-all',
          open && 'bg-card border-ring',
          error && 'border-status-urgent-fg',
          className
        )}
      >
        <span className={cn(!selected && 'text-muted-foreground')}>
          {selected ? selected.label : placeholder}
        </span>
        <FiChevronDown
          className={cn(
            'h-4 w-4 text-muted-foreground transition-transform',
            open && 'rotate-180'
          )}
        />
      </button>

      {open && (
        <div
          className={cn(
            'absolute z-50 mt-1 max-h-64 w-full overflow-auto rounded-xl border border-border-custom',
            'bg-card/90 text-card-foreground shadow-xl backdrop-blur-xl p-1',
            'animate-in'
          )}
        >
          {options.length === 0 && (
            <div className="px-3 py-2 text-sm text-muted-foreground">
              Aucune option
            </div>
          )}
          {options.map((option) => (
            <button
              key={option.value}
              type="button"
              disabled={option.disabled}
              onClick={() => {
                onValueChange?.(option.value);
                setOpen(false);
              }}
              className={cn(
                'relative flex w-full items-center rounded-lg py-2 pl-8 pr-2 text-sm text-left',
                'transition-colors hover:bg-secondary/10 hover:text-secondary',
                'disabled:pointer-events-none disabled:opacity-50',
                option.value === value && 'font-semibold text-secondary'
              )}
            >
              <span className="absolute left-2 flex h-3.5 w-3.5 items-center justify-center">
                {option.value === value && <FiCheck className="h-4 w-4" />}
              </span>
              <span className="truncate">{option.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}