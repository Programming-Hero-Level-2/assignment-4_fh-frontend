'use client';

import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { X } from 'lucide-react';
import { useFormContext, useWatch } from 'react-hook-form';
import type { HomeFilters } from '@/components/modules/home/home.types';

const PRICE_OPTIONS = [
  { value: 'budget', label: 'Budget ($)' },
  { value: 'mid', label: 'Mid ($$)' },
  { value: 'premium', label: 'Premium ($$$)' },
] as const;

export function SidebarPriceFilterSection() {
  const { control, setValue } = useFormContext<HomeFilters>();
  const priceRange = useWatch({ control, name: 'priceRange' }) ?? [];

  const updatePriceRange = (nextPriceRange: string[]) => {
    setValue('priceRange', nextPriceRange, { shouldDirty: true });
  };

  const togglePrice = (value: string) => {
    const nextPriceRange = priceRange.includes(value)
      ? priceRange.filter((item) => item !== value)
      : [value];

    updatePriceRange(nextPriceRange);
  };

  return (
    <div>
      <div className="mb-2.5 flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Price Range
        </h3>
        {priceRange.length > 0 && (
          <button
            type="button"
            onClick={() => updatePriceRange([])}
            className="flex cursor-pointer items-center gap-0.5 text-[10px] text-muted-foreground transition-colors hover:text-primary"
          >
            <X className="h-2.5 w-2.5" /> Clear
          </button>
        )}
      </div>

      <div className="space-y-1.5">
        {PRICE_OPTIONS.map(({ value, label }) => (
          <div key={value} className="flex items-center gap-2">
            <Checkbox
              id={`price-${value}`}
              checked={priceRange.includes(value)}
              onCheckedChange={() => togglePrice(value)}
              className="data-[state=checked]:border-primary data-[state=checked]:bg-primary"
            />
            <Label
              htmlFor={`price-${value}`}
              className="cursor-pointer text-sm"
            >
              {label}
            </Label>
          </div>
        ))}
      </div>
    </div>
  );
}
