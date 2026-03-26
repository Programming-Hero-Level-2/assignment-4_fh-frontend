'use client';

import { useMemo, useState } from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Search, X } from 'lucide-react';
import { useFormContext, useWatch } from 'react-hook-form';
import type { HomeFilters } from '@/components/modules/home/home.types';
import type { PaginationType } from '@/types';

const CATEGORY_SHOW_COUNT = 10;

interface SidebarCategoryFilterSectionProps {
  cuisines?: string[];
  pagination?: PaginationType;
  visibleCount?: number;
  onVisibleCountChange?: (count: number) => void;
}

export function SidebarCategoryFilterSection({
  cuisines = [],
  pagination,
  visibleCount,
  onVisibleCountChange,
}: SidebarCategoryFilterSectionProps) {
  const { control, setValue } = useFormContext<HomeFilters>();
  const selectedCategories = useWatch({ control, name: 'category' }) ?? [];
  const [categorySearch, setCategorySearch] = useState('');
  const [localVisibleCategoryCount, setLocalVisibleCategoryCount] =
    useState(CATEGORY_SHOW_COUNT);
  const visibleCategoryCount = visibleCount ?? localVisibleCategoryCount;
  const setVisibleCategoryCount =
    onVisibleCountChange ?? setLocalVisibleCategoryCount;

  const categories = useMemo(() => {
    const safeCuisines = Array.isArray(cuisines) ? cuisines : [];

    return safeCuisines.map((name, index) => ({
      id: `${name}-${index}`,
      name,
      slug: name.toLowerCase().trim().replace(/\s+/g, '-'),
    }));
  }, [cuisines]);

  const updateCategories = (nextCategories: string[]) => {
    setValue('category', nextCategories, { shouldDirty: true });
  };

  const toggleCategory = (slug: string) => {
    const nextCategories = selectedCategories.includes(slug)
      ? selectedCategories.filter((item) => item !== slug)
      : [...selectedCategories, slug];

    updateCategories(nextCategories);
  };

  const hasSearch = categorySearch.trim().length > 0;
  const filteredCategories = hasSearch
    ? categories.filter((category) =>
        category.name.toLowerCase().includes(categorySearch.toLowerCase()),
      )
    : categories;

  const totalItems = pagination?.totalItems ?? filteredCategories.length;
  const displayedCategories = filteredCategories.slice(0, visibleCategoryCount);
  const canShowMore = totalItems > visibleCategoryCount;
  const showPaginationToggle = totalItems > CATEGORY_SHOW_COUNT;
  const showEmpty = pagination?.totalItems === 0;

  const handleSearchChange = (value: string) => {
    setCategorySearch(value);
    setVisibleCategoryCount(CATEGORY_SHOW_COUNT);
  };

  const handleToggleVisible = () => {
    if (canShowMore) {
      setVisibleCategoryCount(totalItems);
      return;
    }

    setVisibleCategoryCount(CATEGORY_SHOW_COUNT);
  };

  return (
    <div>
      <div className="mb-2.5 flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Category
        </h3>
        {selectedCategories?.length > 0 && (
          <button
            type="button"
            onClick={() => updateCategories([])}
            className="flex cursor-pointer items-center gap-0.5 text-[10px] text-muted-foreground transition-colors hover:text-primary"
          >
            <X className="h-2.5 w-2.5" /> Clear
          </button>
        )}
      </div>

      <div className="relative mb-2.5">
        <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={categorySearch}
          onChange={(event) => handleSearchChange(event.target.value)}
          placeholder="Search categories…"
          className="h-8 rounded-lg pl-8 text-xs"
        />
      </div>

      <div className="space-y-1.5">
        {showEmpty ? (
          <p className="py-3 text-center text-xs text-muted-foreground">
            No categories found
          </p>
        ) : (
          displayedCategories.map((category) => (
            <div key={category.id} className="flex items-center gap-2">
              <Checkbox
                id={`cat-${category.id}`}
                checked={selectedCategories.includes(category.slug)}
                onCheckedChange={() => toggleCategory(category.slug)}
                className="data-[state=checked]:border-primary cursor-pointer data-[state=checked]:bg-primary"
              />
              <Label
                htmlFor={`cat-${category.id}`}
                className="flex flex-1 cursor-pointer items-center justify-between text-sm"
              >
                <span className="truncate">{category.name}</span>
              </Label>
            </div>
          ))
        )}

        {showPaginationToggle && (
          <button
            type="button"
            onClick={handleToggleVisible}
            className="mt-1 flex w-full items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium text-primary transition-colors hover:bg-primary/5"
          >
            {canShowMore
              ? `See ${totalItems - CATEGORY_SHOW_COUNT} more`
              : 'Show less'}
          </button>
        )}
      </div>
    </div>
  );
}
