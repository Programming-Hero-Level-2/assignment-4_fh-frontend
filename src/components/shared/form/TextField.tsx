'use client';

import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { Eye, EyeOff, LucideProps } from 'lucide-react';
import { ComponentType, useState } from 'react';
import { FieldPath, FieldValues, useFormContext } from 'react-hook-form';

interface TextFieldProps<T extends FieldValues> {
  label?: string;
  placeholder?: string;
  type?: string;
  description?: string;
  disabled?: boolean;
  className?: string;
  inputClassName?: string;
  Icon?: ComponentType<LucideProps>;
  name: FieldPath<T>;
  // rules?: Omit<
  //   RegisterOptions<T, FieldPath<T>>,
  //   'disabled' | 'valueAsNumber' | 'valueAsDate' | 'setValueAs'
  // >;
}

export const TextField = <T extends FieldValues>({
  label,
  placeholder,
  type = 'text',
  description,
  disabled = false,
  className,
  inputClassName,
  name,
  Icon,
}: TextFieldProps<T>) => {
  const [showPassword, setShowPassword] = useState(false);
  const { control } = useFormContext();

  return (
    <FormField
      name={name}
      control={control}
      render={({ field, fieldState: { error } }) => (
        <FormItem className={className}>
          {label && (
            <FormLabel className="text-sm font-medium">{label}</FormLabel>
          )}
          <FormControl>
            <div className={cn(Icon && 'relative')}>
              {Icon && (
                <Icon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              )}
              <Input
                {...field}
                type={type === 'password' && showPassword ? 'text' : type}
                placeholder={placeholder}
                disabled={disabled}
                className={cn(
                  'h-11 rounded-xl',
                  Icon && 'pl-9 ',
                  inputClassName,
                )}
                aria-describedby={error ? `${name}-error` : undefined}
              />

              {type === 'password' && (
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute cursor-pointer! right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              )}
            </div>
          </FormControl>
          {description && <FormDescription>{description}</FormDescription>}
          {error && (
            <FormMessage id={`${name}-error`} className="line-clamp-1 text-xs">
              {error.message}
            </FormMessage>
          )}
        </FormItem>
      )}
    />
  );
};

TextField.displayName = 'TextField';
