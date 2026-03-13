'use client';

import { useState } from 'react';
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { X, Upload } from 'lucide-react';
import { Control, FieldPath, FieldValues } from 'react-hook-form';
import Image from 'next/image';

interface ImageUploadFieldProps<T extends FieldValues> {
  label?: string;
  description?: string;
  className?: string;
  previewClassName?: string;
  name: FieldPath<T>;
  control: Control<T>;
  accept?: string;
  maxSize?: number; // in MB
}

/**
 * Nested component to handle hooks inside the FormField render function.
 * This bypasses the limitation of hooks not being allowed inside callbacks.
 */
const ImageUploadInput = ({
  field,
  error,
  accept,
  maxSize,
  previewClassName,
  name,
}: {
  field: { value: string; onChange: (value: string) => void };
  error: { message?: string } | undefined;
  accept: string;
  maxSize: number;
  previewClassName: string;
  name: string;
}) => {
  const preview = field.value || null;
  const [fileName, setFileName] = useState<string>('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const fileSizeMB = file.size / (1024 * 1024);
    if (fileSizeMB > maxSize) {
      console.error(`File size must be less than ${maxSize}MB`);
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      setFileName(file.name);
      field.onChange(result);
    };
    reader.readAsDataURL(file);
  };

  const handleRemove = () => {
    setFileName('');
    field.onChange('');
  };

  return (
    <div className="space-y-3">
      <div className={`relative box-border ${previewClassName || 'min-h-40'}`}>
        {!preview ? (
          <div className="relative h-full">
            <Input
              type="file"
              accept={accept}
              onChange={handleFileChange}
              className="hidden"
              id={`${name}-input`}
              aria-describedby={error ? `${name}-error` : undefined}
            />
            <label
              htmlFor={`${name}-input`}
              className="flex h-full items-center justify-center gap-2 rounded-lg border-2 border-dashed border-border bg-muted/40 px-2 py-6 text-center cursor-pointer hover:border-primary/50 hover:bg-muted/60 transition"
            >
              <Upload className="h-5 w-5 text-muted-foreground" />
              <div className="flex flex-col items-start">
                <span className="text-sm font-medium text-foreground">
                  Click to upload
                </span>
                <span className="text-xs text-muted-foreground">
                  {accept === 'image/*'
                    ? 'PNG, JPG, GIF up to 5MB'
                    : `${accept} up to ${maxSize}MB`}
                </span>
              </div>
            </label>
          </div>
        ) : (
          <div className="relative h-full w-full rounded-lg overflow-hidden border border-border bg-muted/40">
            <Image src={preview} alt="Preview" fill className="object-cover" />
            <button
              type="button"
              onClick={handleRemove}
              className="absolute top-2 right-2 rounded-full bg-destructive p-1.5 text-destructive-foreground hover:bg-destructive/90 transition shadow-md z-10"
            >
              <X className="h-4 w-4" />
            </button>
            <label
              htmlFor={`${name}-input-replace`}
              className="absolute inset-0 flex items-center justify-center bg-black/0 hover:bg-black/40 opacity-0 hover:opacity-100 transition cursor-pointer"
            >
              <Upload className="h-6 w-6 text-white" />
            </label>
            <Input
              type="file"
              accept={accept}
              onChange={handleFileChange}
              className="hidden"
              id={`${name}-input-replace`}
            />
          </div>
        )}
      </div>

      {fileName && (
        <p className="text-xs text-muted-foreground truncate">{fileName}</p>
      )}
    </div>
  );
};

export const ImageUploadField = <T extends FieldValues>({
  label,
  description,
  className,
  previewClassName = 'h-32 w-32',
  name,
  control,
  accept = 'image/*',
  maxSize = 5,
}: ImageUploadFieldProps<T>) => {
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
            <ImageUploadInput
              field={field}
              error={error}
              accept={accept}
              maxSize={maxSize}
              previewClassName={previewClassName}
              name={name}
            />
          </FormControl>
          {description && (
            <FormDescription className="text-xs">{description}</FormDescription>
          )}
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

ImageUploadField.displayName = 'ImageUploadField';
