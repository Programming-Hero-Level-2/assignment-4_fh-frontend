'use client';

import { Checkbox } from '@/components/ui/checkbox';
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
} from '@/components/ui/form';
import { FieldPath, FieldValues, useFormContext } from 'react-hook-form';

interface CheckboxFieldProps<T extends FieldValues> {
  label?: string;
  description?: string;
  disabled?: boolean;
  className?: string;
  name: FieldPath<T>;
}

export const CheckboxField = <T extends FieldValues>({
  label,
  description,
  disabled = false,
  className,
  name,
}: CheckboxFieldProps<T>) => {
  const { control } = useFormContext();

  return (
    <FormField
      name={name}
      control={control}
      render={({ field, fieldState: { error } }) => (
        <FormItem
          className={`flex items-start gap-3 space-y-0 ${className || ''}`}
        >
          <FormControl>
            <Checkbox
              checked={field.value}
              onCheckedChange={field.onChange}
              className="cursor-pointer"
              disabled={disabled}
              aria-describedby={error ? `${name}-error` : undefined}
            />
          </FormControl>
          <div className="space-y-1 leading-none">
            {label && (
              <FormLabel className="text-sm font-medium">{label}</FormLabel>
            )}
            {description && <FormDescription>{description}</FormDescription>}
            {/* {error && (
              <FormMessage
                id={`${name}-error`}
                className="line-clamp-1 text-xs"
              >
                {error.message}
              </FormMessage>
            )} */}
          </div>
        </FormItem>
      )}
    />
  );
};

CheckboxField.displayName = 'CheckboxField';
