'use client';

import Image from 'next/image';
import { useState } from 'react';
import { Edit2, Flame, Leaf, Trash2, UtensilsCrossed } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import type { ProviderMeal } from '@/services/meal';

type ProviderMealCardProps = {
  meal: ProviderMeal;
  onEdit: (meal: ProviderMeal) => void;
  onDelete: (meal: ProviderMeal) => void;
  onToggleAvailability: (meal: ProviderMeal, nextValue: boolean) => void;
};

export function ProviderMealCard({
  meal,
  onEdit,
  onDelete,
  onToggleAvailability,
}: ProviderMealCardProps) {
  const [imageError, setImageError] = useState(false);
  const hasImage = Boolean(meal.image) && !imageError;

  return (
    <div className="overflow-hidden rounded-2xl border bg-card shadow-sm transition-shadow hover:shadow-md">
      <div className="relative h-40 overflow-hidden bg-muted">
        {hasImage ? (
          <Image
            src={meal.image}
            alt={meal.name}
            fill
            sizes="(max-width: 768px) 100vw, 300px"
            className="object-cover transition-transform duration-300 hover:scale-105"
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-linear-to-br from-amber-50 via-orange-50 to-rose-100 dark:from-zinc-900 dark:via-zinc-800 dark:to-zinc-900">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/80 shadow-sm ring-1 ring-black/5 dark:bg-white/10 dark:ring-white/10">
              <UtensilsCrossed className="h-7 w-7 text-orange-500 dark:text-orange-300" />
            </div>
          </div>
        )}

        <div className="absolute left-2 top-2 flex gap-1.5">
          {meal.isVeg && (
            <Badge className="gap-0.5 bg-green-500 px-1.5 py-0.5 text-[10px] text-white">
              <Leaf className="h-2.5 w-2.5" /> Veg
            </Badge>
          )}
          {meal.isBestSeller && (
            <Badge className="gap-0.5 bg-orange-500 px-1.5 py-0.5 text-[10px] text-white">
              <Flame className="h-2.5 w-2.5" /> Best Seller
            </Badge>
          )}
        </div>

        <div className="absolute right-2 top-2">
          <Badge
            variant="secondary"
            className="border-0 bg-black/60 text-[10px] text-white"
          >
            {meal.category}
          </Badge>
        </div>
      </div>

      <div className="space-y-3 p-4">
        <div>
          <h3 className="text-sm font-semibold leading-tight text-foreground">
            {meal.name}
          </h3>
          <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
            {meal.description}
          </p>
        </div>

        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-base font-bold text-foreground">
              ${Number(meal.price).toFixed(2)}
            </p>
            <p className="text-[10px] text-muted-foreground">
              ⏱ {meal.preparationTime}
            </p>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-xs text-muted-foreground">Available</span>
            <Switch
              checked={meal.isAvailable}
              onCheckedChange={(nextValue) =>
                onToggleAvailability(meal, nextValue)
              }
              className="scale-75 data-[state=checked]:bg-primary cursor-pointer"
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Badge
            variant="secondary"
            className={
              meal.isAvailable
                ? 'bg-emerald-100 text-emerald-700'
                : 'bg-muted text-muted-foreground'
            }
          >
            {meal.isAvailable ? 'Available' : 'Unavailable'}
          </Badge>
        </div>

        <div className="flex gap-2 border-t pt-1">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onEdit(meal)}
            className="h-8 flex-1 gap-1.5 rounded-lg text-xs"
          >
            <Edit2 className="h-3 w-3" /> Edit
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onDelete(meal)}
            className="h-8 rounded-lg border-destructive/20 px-3 text-destructive hover:bg-destructive/10"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>
    </div>
  );
}

ProviderMealCard.displayName = 'ProviderMealCard';
