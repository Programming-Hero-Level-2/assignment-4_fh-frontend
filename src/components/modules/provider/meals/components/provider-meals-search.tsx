'use client';

import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';

type ProviderMealsSearchProps = {
  search: string;
  onSearchChange: (value: string) => void;
};

export function ProviderMealsSearch({
  search,
  onSearchChange,
}: ProviderMealsSearchProps) {
  return (
    <div className="relative max-w-sm">
      <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        value={search}
        onChange={(event) => onSearchChange(event.target.value)}
        placeholder="Search meals..."
        className="h-9 rounded-xl pl-9"
      />
    </div>
  );
}

ProviderMealsSearch.displayName = 'ProviderMealsSearch';
