'use client';

import { useState } from 'react';
import { AppModal } from '@/components/shared/AppModal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Filter, RotateCcw, Search, X } from 'lucide-react';
import {
  MEAL_FLAG_FILTERS,
  MEAL_STATUS_FILTERS,
  type MealFlagFilter,
  type MealStatusFilter,
} from '../lib/query-params';

type ProviderMealsFiltersProps = {
  searchText: string;
  statusFilter: MealStatusFilter;
  vegetarianFilter: MealFlagFilter;
  bestSellerFilter: MealFlagFilter;
  hasActiveFilters: boolean;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: MealStatusFilter) => void;
  onVegetarianChange: (value: MealFlagFilter) => void;
  onBestSellerChange: (value: MealFlagFilter) => void;
  onResetFilters: () => void;
};

const STATUS_LABELS: Record<MealStatusFilter, string> = {
  ALL: 'All statuses',
  AVAILABLE: 'Available',
  UNAVAILABLE: 'Unavailable',
};

const FLAG_LABELS: Record<MealFlagFilter, string> = {
  ALL: 'All',
  YES: 'Yes',
  NO: 'No',
};

export function ProviderMealsFilters({
  searchText,
  statusFilter,
  vegetarianFilter,
  bestSellerFilter,
  hasActiveFilters,
  onSearchChange,
  onStatusChange,
  onVegetarianChange,
  onBestSellerChange,
  onResetFilters,
}: ProviderMealsFiltersProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="flex items-center gap-3">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchText}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search meals..."
            className="h-9 rounded-md border-border/70 pl-9 pr-9"
          />
          {searchText && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="ml-auto flex items-center">
          <Button
            type="button"
            variant="outline"
            className="relative h-9 rounded-md border-border/70 bg-background/80 px-3"
            onClick={() => setOpen(true)}
            aria-label="Open filters"
            title="Open filters"
          >
            <Filter className="h-4 w-4" />
            <span className="ml-1.5 text-sm font-medium">Filters</span>
            {hasActiveFilters && (
              <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-primary" />
            )}
          </Button>
        </div>
      </div>

      <AppModal
        open={open}
        onClose={() => setOpen(false)}
        title="Filter meals"
        description="Search and narrow meals using backend filters."
        className="max-w-xl"
        footer={
          <>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              className="rounded-md"
            >
              Close
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={onResetFilters}
              disabled={!hasActiveFilters}
              className="gap-1.5 rounded-md"
            >
              <RotateCcw className="h-4 w-4" />
              Reset
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <p className="mb-2 text-sm font-medium text-foreground">Status</p>
              <Select
                value={statusFilter}
                onValueChange={(value) =>
                  onStatusChange(value as MealStatusFilter)
                }
              >
                <SelectTrigger className="h-10 w-full cursor-pointer rounded-md border-border/70">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  {MEAL_STATUS_FILTERS.map((value) => (
                    <SelectItem key={value} value={value}>
                      {STATUS_LABELS[value]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <p className="mb-2 text-sm font-medium text-foreground">
                Vegetarian
              </p>
              <Select
                value={vegetarianFilter}
                onValueChange={(value) =>
                  onVegetarianChange(value as MealFlagFilter)
                }
              >
                <SelectTrigger className="h-10 w-full cursor-pointer rounded-md border-border/70">
                  <SelectValue placeholder="Vegetarian" />
                </SelectTrigger>
                <SelectContent>
                  {MEAL_FLAG_FILTERS.map((value) => (
                    <SelectItem key={value} value={value}>
                      {value === 'ALL'
                        ? 'All'
                        : value === 'YES'
                          ? 'Vegetarian'
                          : 'Non-vegetarian'}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <p className="mb-2 text-sm font-medium text-foreground">
                Best seller
              </p>
              <Select
                value={bestSellerFilter}
                onValueChange={(value) =>
                  onBestSellerChange(value as MealFlagFilter)
                }
              >
                <SelectTrigger className="h-10 w-full cursor-pointer rounded-md border-border/70">
                  <SelectValue placeholder="Best seller" />
                </SelectTrigger>
                <SelectContent>
                  {MEAL_FLAG_FILTERS.map((value) => (
                    <SelectItem key={value} value={value}>
                      {value === 'ALL'
                        ? 'All'
                        : value === 'YES'
                          ? 'Best seller'
                          : 'Regular'}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </AppModal>
    </>
  );
}

ProviderMealsFilters.displayName = 'ProviderMealsFilters';
