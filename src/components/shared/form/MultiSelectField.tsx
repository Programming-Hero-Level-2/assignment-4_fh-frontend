'use client';

import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { X } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  FieldPath,
  FieldValues,
  useFormContext
} from 'react-hook-form';

interface MultiSelectFieldProps<T extends FieldValues> {
  label?: string;
  placeholder?: string;
  description?: string;
  disabled?: boolean;
  options: string[];
  className?: string;
  name: FieldPath<T>;
}

export const MultiSelectField = <T extends FieldValues>({
  label,
  placeholder = 'Select items...',
  description,
  disabled = false,
  options,
  className,
  name,
}: MultiSelectFieldProps<T>) => {
  const { control } = useFormContext();

  return (
    <FormField
      name={name}
      control={control}
      render={({ field, fieldState: { error } }) => {
        const MultiSelectInput = () => {
          const [selectedValues, setSelectedValues] = useState<string[]>(
            field.value || [],
          );

          useEffect(() => {
            setSelectedValues(field.value || []);
            // eslint-disable-next-line react-hooks/exhaustive-deps
          }, [field.value]);

          const addValue = (value: string) => {
            if (!selectedValues.includes(value)) {
              const updated = [...selectedValues, value];
              setSelectedValues(updated);
              field.onChange(updated);
            }
          };

          const removeValue = (value: string) => {
            const updated = selectedValues.filter((v) => v !== value);
            setSelectedValues(updated);
            field.onChange(updated);
          };

          const availableOptions = options.filter(
            (opt) => !selectedValues.includes(opt),
          );

          return (
            <div className="space-y-2">
              <Select
                value=""
                onValueChange={(value) => {
                  if (value) addValue(value);
                }}
                disabled={disabled}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder={placeholder} />
                </SelectTrigger>
                <SelectContent>
                  {availableOptions.length === 0 ? (
                    <div className="px-2 py-6 text-center text-sm text-muted-foreground">
                      No more options available
                    </div>
                  ) : (
                    availableOptions.map((option) => (
                      <SelectItem key={option} value={option}>
                        {option}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>

              {selectedValues.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {selectedValues.map((value) => (
                    <span
                      key={value}
                      className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1.5 text-sm font-medium text-primary border border-primary/20"
                    >
                      {value}
                      <button
                        type="button"
                        onClick={() => removeValue(value)}
                        disabled={disabled}
                        className="hover:bg-primary/20 rounded-full p-0.5 transition disabled:opacity-50"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          );
        };

        return (
          <FormItem className={className}>
            {label && (
              <FormLabel className="text-sm font-medium">{label}</FormLabel>
            )}
            <FormControl>
              <MultiSelectInput />
            </FormControl>
            {description && <FormDescription>{description}</FormDescription>}
            {error && (
              <FormMessage
                id={`${name}-error`}
                className="line-clamp-1 text-xs"
              >
                {error.message}
              </FormMessage>
            )}
          </FormItem>
        );
      }}
    />
  );
};

MultiSelectField.displayName = 'MultiSelectField';
