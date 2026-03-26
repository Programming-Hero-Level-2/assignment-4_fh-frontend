'use client';

import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { X } from 'lucide-react';
import { useFormContext, useWatch } from 'react-hook-form';
import type { HomeFilters } from '@/components/modules/home/home.types';

export function SidebarDietFilterSection() {
  const { control, setValue } = useFormContext<HomeFilters>();
  const isVeg = useWatch({ control, name: 'isVeg' }) ?? false;

  const updateDiet = (nextIsVeg: boolean) => {
    setValue('isVeg', nextIsVeg, { shouldDirty: true });
  };

  return (
    <div>
      <div className="mb-2.5 flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Diet
        </h3>
        {isVeg && (
          <button
            type="button"
            onClick={() => updateDiet(false)}
            className="flex items-center gap-0.5 text-[10px] text-muted-foreground transition-colors hover:text-primary"
          >
            <X className="h-2.5 w-2.5" /> Clear
          </button>
        )}
      </div>

      <div className="flex items-center gap-2">
        <Checkbox
          id="veg-only"
          checked={isVeg}
          onCheckedChange={(checked) => updateDiet(!!checked)}
          className="data-[state=checked]:border-green-500 data-[state=checked]:bg-green-500"
        />
        <Label
          htmlFor="veg-only"
          className="cursor-pointer text-sm font-medium"
        >
          🌿 Vegetarian Only
        </Label>
      </div>
    </div>
  );
}
