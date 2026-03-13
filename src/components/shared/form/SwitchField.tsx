'use client';

import {
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/utils';
import { FieldPath, FieldValues, useFormContext } from 'react-hook-form';

interface SwitchFieldProps<T extends FieldValues> {
  name: FieldPath<T>;
  label?: string;
  description?: string;
  className?: string;
  switchClassName?: string;
  disabled?: boolean;
  manual?: boolean;
  onCheckedChange?: (checked: boolean) => void;
}

export const SwitchField = <T extends FieldValues>({
  name,
  label,
  description,
  className,
  switchClassName,
  disabled = false,
  manual = false,
  onCheckedChange,
}: SwitchFieldProps<T>) => {
  const { control } = useFormContext<T>();

  return (
    <FormField
      name={name}
      control={control}
      render={({ field, fieldState: { error } }) => (
        <FormItem className={cn('space-y-2', className)}>
          <div className="flex items-center justify-between rounded-xl bg-background px-4 py-1">
            <div>
              {label && (
                <FormLabel className="text-sm font-medium text-foreground">
                  {label}
                </FormLabel>
              )}
              {description && (
                <FormDescription className="text-xs text-muted-foreground">
                  {description}
                </FormDescription>
              )}
            </div>

            <Switch
              checked={Boolean(field.value)}
              onCheckedChange={(checked) => {
                if (!manual) {
                  field.onChange(checked);
                }
                onCheckedChange?.(checked);
              }}
              disabled={disabled}
              className={cn('cursor-pointer', switchClassName)}
            />
          </div>

          {error && (
            <FormMessage className="text-xs">{error.message}</FormMessage>
          )}
        </FormItem>
      )}
    />
  );
};

SwitchField.displayName = 'SwitchField';
