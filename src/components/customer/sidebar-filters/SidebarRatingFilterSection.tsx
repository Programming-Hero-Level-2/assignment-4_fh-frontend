'use client';

import { CheckboxField } from '@/components/customer/sidebar-filters/CheckboxField';
import { Star, X } from 'lucide-react';
import { useFormContext, useWatch } from 'react-hook-form';
import type { HomeFilters } from '@/components/modules/home/home.types';

const RATING_OPTIONS = [5, 4.5, 4.0, 3.5, 3.0] as const;

export function SidebarRatingFilterSection() {
  const { control, setValue } = useFormContext<HomeFilters>();
  const rating = useWatch({ control, name: 'rating' }) ?? [];

  const updateRating = (nextRating: number[]) => {
    setValue('rating', nextRating, { shouldDirty: true });
  };

  const toggleRating = (value: number) => {
    const nextRating = rating.includes(value) ? [] : [value];

    updateRating(nextRating);
  };

  return (
    <div>
      <div className="mb-2.5 flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Minimum Rating
        </h3>
        {rating.length > 0 && (
          <button
            type="button"
            onClick={() => updateRating([])}
            className="flex items-center gap-0.5 text-[10px] text-muted-foreground transition-colors hover:text-primary"
          >
            <X className="h-2.5 w-2.5" /> Clear
          </button>
        )}
      </div>

      <div className="space-y-1.5">
        {RATING_OPTIONS.map((value) => (
          <CheckboxField
            key={value}
            id={`rating-${value}`}
            checked={rating.includes(value)}
            onCheckedChange={() => toggleRating(value)}
            labelClassName="flex cursor-pointer items-center gap-1.5 text-sm"
            label={
              <>
                <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
                {value}+ stars
              </>
            }
          />
        ))}
      </div>
    </div>
  );
}
