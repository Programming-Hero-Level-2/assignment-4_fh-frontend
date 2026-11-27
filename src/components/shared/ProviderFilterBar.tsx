'use client';

import type { ReactNode } from 'react';
import { RotateCcw, Search, X } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

type ProviderFilterBarProps = {
  searchText: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder: string;
  /** Defaults to `onSearchChange('')`. */
  onSearchClear?: () => void;
  /** Locks the clear button while a (filter) navigation is pending. */
  disableSearchClear?: boolean;
  /** Extra controls (selects, filter button, reset) rendered on the right. */
  children?: ReactNode;
};

/**
 * Filter bar shared by the provider meals, categories and orders views: search
 * field with a clear button on the left, view-specific controls on the right.
 */
export function ProviderFilterBar({
  searchText,
  onSearchChange,
  searchPlaceholder,
  onSearchClear,
  disableSearchClear = false,
  children,
}: ProviderFilterBarProps) {
  const handleClear = onSearchClear ?? (() => onSearchChange(''));

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="relative w-full sm:max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={searchText}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder={searchPlaceholder}
          className="h-9 rounded-md border-border/70 pl-9 pr-9"
        />
        {searchText && (
          <button
            type="button"
            onClick={handleClear}
            disabled={disableSearchClear}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground disabled:cursor-not-allowed disabled:opacity-60"
            aria-label="Clear search"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {children ? (
        <div className="flex flex-wrap items-center gap-3 sm:ml-auto">
          {children}
        </div>
      ) : null}
    </div>
  );
}

type ResetFiltersButtonProps = {
  onClick: () => void;
  disabled?: boolean;
  label?: string;
};

export function ResetFiltersButton({
  onClick,
  disabled,
  label = 'Reset filters',
}: ResetFiltersButtonProps) {
  return (
    <Button
      type="button"
      variant="outline"
      className="h-9 rounded-md border-border/70 bg-background/80 px-3"
      onClick={onClick}
      disabled={disabled}
      aria-label="Reset filters"
      title="Reset filters"
    >
      <RotateCcw className="mr-1.5 h-4 w-4" />
      {label}
    </Button>
  );
}
