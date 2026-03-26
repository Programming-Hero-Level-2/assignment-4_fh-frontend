'use client';

import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import type { ReactNode } from 'react';

interface CheckboxFieldProps {
  id: string;
  checked: boolean;
  onCheckedChange: () => void;
  label: ReactNode;
  className?: string;
  checkboxClassName?: string;
  labelClassName?: string;
}

export function CheckboxField({
  id,
  checked,
  onCheckedChange,
  label,
  className,
  checkboxClassName,
  labelClassName,
}: CheckboxFieldProps) {
  return (
    <div className={className ?? 'flex items-center gap-2'}>
      <Checkbox
        id={id}
        checked={checked}
        onCheckedChange={onCheckedChange}
        className={
          checkboxClassName ??
          'data-[state=checked]:border-primary data-[state=checked]:bg-primary'
        }
      />
      <Label
        htmlFor={id}
        className={labelClassName ?? 'cursor-pointer text-sm'}
      >
        {label}
      </Label>
    </div>
  );
}
