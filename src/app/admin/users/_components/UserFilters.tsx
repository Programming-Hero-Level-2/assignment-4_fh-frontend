'use client';

import { Search, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { ROLES, RoleFilter } from './role-meta';
import { Counts } from './UserRoleSummary';

export function UserFilters({
  search,
  onSearchChange,
  roleFilter,
  onRoleFilterChange,
  counts,
}: {
  search: string;
  onSearchChange: (value: string) => void;
  roleFilter: RoleFilter;
  onRoleFilterChange: (value: RoleFilter) => void;
  counts: Counts;
}) {
  return (
    <div className="flex flex-col sm:flex-row gap-3">
      <div className="relative flex-1 max-w-xs">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search users…"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-9 pr-9 h-9 rounded-xl"
        />
        {search && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => onSearchChange('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
      <div className="flex gap-1 rounded-xl border bg-muted/40 p-1">
        {ROLES.map((r) => (
          <button
            key={r}
            onClick={() => onRoleFilterChange(r)}
            className={cn(
              'px-3 py-1 rounded-lg text-xs font-medium capitalize transition-all',
              roleFilter === r
                ? 'bg-primary text-white shadow'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {r} <span className="opacity-70">({counts[r]})</span>
          </button>
        ))}
      </div>
    </div>
  );
}

UserFilters.displayName = 'UserFilters';
