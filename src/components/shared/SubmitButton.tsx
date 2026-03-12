'use client';

import { Button } from '@/components/ui/button';
import { ButtonProps } from '@base-ui/react';
import { ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SubmitButtonProps extends ButtonProps {
  children: ReactNode;
  isLoading?: boolean;
  loadingText?: string;
  icon?: ReactNode;
  iconPosition?: 'left' | 'right';
  variant?: 'contained' | 'outlined';
}

export const SubmitButton = ({
  children,
  isLoading = false,
  loadingText,
  disabled,
  className,
  icon,
  iconPosition = 'left',
  variant = 'contained',
  ...props
}: SubmitButtonProps) => {
  const variantClasses =
    variant === 'outlined'
      ? 'border border-primary text-primary bg-transparent hover:bg-primary hover:text-primary-foreground'
      : 'bg-primary hover:bg-primary/90 text-primary-foreground';

  return (
    <Button
      {...props}
      disabled={isLoading || disabled}
      className={cn(
        `w-full cursor-pointer h-11 rounded-xl font-semibold`,
        variantClasses,
        className,
      )}
      type={props.type || 'submit'}
    >
      <div className="flex items-center justify-center gap-2">
        {isLoading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          icon && iconPosition === 'left' && <span>{icon}</span>
        )}
        <span>{isLoading && loadingText ? loadingText : children}</span>
        {!isLoading && icon && iconPosition === 'right' && <span>{icon}</span>}
      </div>
    </Button>
  );
};

SubmitButton.displayName = 'SubmitButton';
