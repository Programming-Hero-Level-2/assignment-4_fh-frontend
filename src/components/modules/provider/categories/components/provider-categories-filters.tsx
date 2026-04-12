'use client';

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
import type { ProviderCategoryStatusFilter } from '../lib/types';

type ProviderCategoriesFiltersProps = {
  searchText: string;
  statusFilter: ProviderCategoryStatusFilter;
  hasActiveFilters: boolean;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: ProviderCategoryStatusFilter) => void;
  onResetFilters: () => void;
};

export function ProviderCategoriesFilters({
  searchText,
  statusFilter,
  hasActiveFilters,
  onSearchChange,
  onStatusChange,
  onResetFilters,
}: ProviderCategoriesFiltersProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="relative w-full sm:max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search categories..."
          value={searchText}
          onChange={(event) => onSearchChange(event.target.value)}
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

      <div className="flex flex-wrap items-center gap-3 sm:ml-auto">
        <div className="w-full sm:w-[180px]">
          <Select
            value={statusFilter}
            onValueChange={(value) =>
              onStatusChange(value as ProviderCategoryStatusFilter)
            }
          >
            <SelectTrigger className="h-9 w-full cursor-pointer rounded-md border-border/70">
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-muted-foreground" />
                <SelectValue placeholder="Filter status" />
              </div>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All</SelectItem>
              <SelectItem value="ACTIVE">Active</SelectItem>
              <SelectItem value="INACTIVE">Inactive</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {hasActiveFilters && (
          <Button
            type="button"
            variant="outline"
            className="h-9 rounded-md border-border/70 bg-background/80 px-3"
            onClick={onResetFilters}
            aria-label="Reset filters"
            title="Reset filters"
          >
            <RotateCcw className="mr-1.5 h-4 w-4" />
            Reset
          </Button>
        )}
      </div>
    </div>
  );
}
