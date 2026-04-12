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
  Control,
  FieldPath,
  FieldValues,
  useFormContext,
} from 'react-hook-form';

type MultiSelectOption = string | { label: string; value: string };

interface MultiSelectFieldProps<T extends FieldValues> {
  label?: string;
  placeholder?: string;
  description?: string;
  disabled?: boolean;
  options: MultiSelectOption[];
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
  const { control } = useFormContext<T>();

  const normalizedOptions = options.map((option) =>
    typeof option === 'string' ? { label: option, value: option } : option,
  );

  return (
    <FormField
      name={name}
      control={control}
      render={({ field, fieldState: { error } }) => {
        const MultiSelectInput = () => {
          const [selectedValues, setSelectedValues] = useState<string[]>(
            field.value || [],
          );

          const selectedOptions = selectedValues
            .map((value) => {
              const matchedOption = normalizedOptions.find(
                (option) => option.value === value,
              );

              return matchedOption;
            })
            .filter((option): option is { label: string; value: string } =>
              Boolean(option),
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

          const availableOptions = normalizedOptions.filter(
            (opt) => !selectedValues.includes(opt.value),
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
                <SelectTrigger className="w-full cursor-pointer">
                  <SelectValue placeholder={placeholder} />
                </SelectTrigger>
                <SelectContent>
                  {availableOptions.length === 0 ? (
                    <div className="px-2 py-6 text-center text-sm text-muted-foreground">
                      No more options available
                    </div>
                  ) : (
                    availableOptions.map((option) => (
                      <SelectItem
                        className="cursor-pointer"
                        key={option.value}
                        value={option.value}
                      >
                        {option.label}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>

              {selectedValues.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {selectedOptions.map((option) => (
                    <span
                      key={option.value}
                      className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1.5 text-sm font-medium text-primary border border-primary/20"
                    >
                      {option.label}
                      <button
                        type="button"
                        onClick={() => removeValue(option.value)}
                        disabled={disabled}
                        className="hover:bg-primary/20 cursor-pointer rounded-full p-0.5 transition disabled:opacity-50"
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
