'use client';

import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import {
  Control,
  FieldPath,
  FieldValues,
  RegisterOptions,
  useFormContext,
} from 'react-hook-form';

interface TextareaFieldProps<T extends FieldValues> {
  label?: string;
  placeholder?: string;
  description?: string;
  disabled?: boolean;
  rows?: number;
  className?: string;
  textareaClassName?: string;
  name: FieldPath<T>;
  control?: Control<T>;
  rules?: Omit<
    RegisterOptions<T, FieldPath<T>>,
    'disabled' | 'valueAsNumber' | 'valueAsDate' | 'setValueAs'
  >;
}

export const TextareaField = <T extends FieldValues>({
  label,
  placeholder,
  description,
  disabled = false,
  rows = 3,
  className,
  textareaClassName,
  name,
  control,
  rules,
}: TextareaFieldProps<T>) => {
  const form = useFormContext<T>();
  const formControl = control ?? form.control;

  return (
    <FormField
      name={name}
      control={formControl}
      rules={rules}
      render={({ field, fieldState: { error } }) => (
        <FormItem className={className}>
          {label && (
            <FormLabel className="text-sm font-medium">{label}</FormLabel>
          )}
          <FormControl>
            <Textarea
              {...field}
              rows={rows}
              placeholder={placeholder}
              disabled={disabled}
              className={textareaClassName}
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

TextareaField.displayName = 'TextareaField';
