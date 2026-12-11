import * as React from 'react';
import type { IconType } from 'react-icons';
import { cn } from '@/lib/utils/cn';

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: boolean;
  label?: string;
  leftIcon?: IconType;
  rightIcon?: IconType;
  onRightIconClick?: () => void;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      type = 'text',
      error,
      label,
      leftIcon: LeftIcon,
      rightIcon: RightIcon,
      onRightIconClick,
      ...props
    },
    ref
  ) => {
    return (
      <div>
        {label && (
          <label className="mb-1.5 block text-sm font-medium text-foreground">
            {label}
          </label>
        )}
        <div className="relative w-full">
          {LeftIcon && (
            <LeftIcon
              className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none"
            />
          )}
          <input
            type={type}
            ref={ref}
            className={cn(
              'flex h-11 w-full rounded-xl bg-muted border border-transparent px-4 py-2.5 text-sm text-foreground',
              'placeholder:text-muted-foreground',
              'focus:bg-card focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/30',
              'disabled:cursor-not-allowed disabled:opacity-50',
              'transition-all',
              LeftIcon && 'pl-10',
              RightIcon && 'pr-10',
              error &&
                'border-status-urgent-fg focus:border-status-urgent-fg focus:ring-status-urgent-fg/20',
              className
            )}
            {...props}
          />
          {RightIcon &&
            (onRightIconClick ? (
              <button
                type="button"
                onClick={onRightIconClick}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                aria-label={label ? `Afficher ${label}` : 'Toggle'}
              >
                <RightIcon className="h-4 w-4" />
              </button>
            ) : (
              <RightIcon className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
            ))}
        </div>
      </div>
    );
  }
);
Input.displayName = 'Input';

export { Input };