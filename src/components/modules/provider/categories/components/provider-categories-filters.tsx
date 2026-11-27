'use client';

import {
  ProviderFilterBar,
  ResetFiltersButton,
} from '@/components/shared/ProviderFilterBar';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Filter } from 'lucide-react';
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
    <ProviderFilterBar
      searchText={searchText}
      onSearchChange={onSearchChange}
      searchPlaceholder="Search categories..."
    >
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
        <ResetFiltersButton onClick={onResetFilters} label="Reset" />
      )}
    </ProviderFilterBar>
  );
}
