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
import {
  Control,
  FieldPath,
  FieldValues,
  RegisterOptions,
} from 'react-hook-form';

interface TextInputFieldProps<T extends FieldValues> {
  label?: string;
  placeholder?: string;
  type?: string;
  description?: string;
  disabled?: boolean;
  className?: string;
  inputClassName?: string;
  name: FieldPath<T>;
  control: Control<T>;
  rules?: Omit<
    RegisterOptions<T, FieldPath<T>>,
    'disabled' | 'valueAsNumber' | 'valueAsDate' | 'setValueAs'
  >;
}

export const TextInputField = <T extends FieldValues>({
  label,
  placeholder,
  type = 'text',
  description,
  disabled = false,
  className,
  inputClassName,
  name,
  control,
  rules,
}: TextInputFieldProps<T>) => {
  return (
    <FormField
      name={name}
      control={control}
      rules={rules}
      render={({ field, fieldState: { error } }) => (
        <FormItem className={className}>
          {label && (
            <FormLabel className="text-sm font-medium">{label}</FormLabel>
          )}
          <FormControl>
            <Input
              {...field}
              type={type}
              placeholder={placeholder}
              disabled={disabled}
              className={inputClassName}
              aria-describedby={error ? `${name}-error` : undefined}
            />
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

TextInputField.displayName = 'TextInputField';
