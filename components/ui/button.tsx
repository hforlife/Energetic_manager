import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { FiLoader } from 'react-icons/fi';
import type { IconType } from 'react-icons';
import { cn } from '@/lib/utils/cn';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-all active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40',
  {
    variants: {
      variant: {
        primary: 'bg-primary text-primary-foreground hover:brightness-110 shadow-sm',
        secondary: 'bg-secondary text-secondary-foreground hover:brightness-110 shadow-sm',
        outline:         'bg-card text-foreground hover:bg-muted border border-border-custom',
        ghost: 'text-foreground hover:bg-muted',
        destructive: 'bg-danger text-danger-foreground hover:brightness-110 shadow-sm',
        success: 'bg-success text-success-foreground hover:brightness-110 shadow-sm',
        warning: 'bg-warning text-warning-foreground hover:brightness-110 shadow-sm',
        link: 'text-secondary underline-offset-4 hover:underline p-0 h-auto',
      },
      size: {
        sm: 'h-9 px-3 text-xs',
        md: 'h-11 px-5 text-sm',
        lg: 'h-12 px-6 text-base',
        icon: 'h-11 w-11',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  isLoading?: boolean;
  fullWidth?: boolean;
  rightIcon?: IconType;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant,
      size,
      isLoading,
      fullWidth,
      rightIcon: RightIcon,
      children,
      disabled,
      ...props
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        className={cn(
          buttonVariants({ variant, size, className }),
          fullWidth && 'w-full'
        )}
        disabled={disabled || isLoading}
        {...props}
      >
        <FiLoader
          className={cn(
            'h-4 w-4 animate-spin',
            !isLoading && 'hidden'
          )}
        />
        <span className={cn('inline-flex items-center gap-2', isLoading && 'invisible')}>{children}</span>
        {RightIcon ? (
          <RightIcon
            className={cn('h-4 w-4', isLoading && 'hidden')}
          />
        ) : null}
      </button>
    );
  }
);
Button.displayName = 'Button';

export { Button, buttonVariants };