'use client';

import { Pencil, Trash2 } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/utils';

// ─── Props ────────────────────────────────────────────────────────────────────

interface CategoryCardProps {
  /** Emoji or icon character to display */
  emoji: string;
  /** Card title */
  name: string;
  /** Optional description text (clamped to 2 lines) */
  description?: string;
  /** Badge text for item count, e.g. "6 meals" or "3 restaurants" */
  countBadge: string;
  /** Whether the item is active/visible */
  isActive: boolean;
  /** Label shown when active (default: "Visible to users") */
  activeLabel?: string;
  /** Label shown when inactive (default: "Hidden from users") */
  inactiveLabel?: string;
  /** Called when the edit icon is clicked */
  onEdit: () => void;
  /** Called when the delete icon is clicked */
  onDelete: () => void;
  /** Called when the toggle switch is changed */
  onToggle: () => void;
}

// ─── Component ────────────────────────────────────────────────────────────────

export function CategoryCard({
  emoji,
  name,
  description,
  countBadge,
  isActive,
  activeLabel = 'Visible to users',
  inactiveLabel = 'Hidden from users',
  onEdit,
  onDelete,
  onToggle,
}: CategoryCardProps) {
  return (
    <div className="group relative flex flex-col gap-3 rounded-2xl border border-border/70 bg-card/80 p-4 shadow-sm backdrop-blur-sm transition-all hover:border-primary/20 hover:shadow-md">
      {/* Hover action buttons – top-right */}
      <div className="absolute top-3 right-3 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={onEdit}
          className="flex h-7 w-7 items-center justify-center rounded-lg border border-border/70 bg-background/90 text-muted-foreground transition-colors hover:border-primary/30 hover:text-primary"
        >
          <Pencil className="h-3.5 w-3.5 cursor-pointer" />
        </button>
        <button
          onClick={onDelete}
          className="flex h-7 w-7 items-center justify-center rounded-lg border border-border/70 bg-background/90 text-muted-foreground transition-colors hover:border-destructive/30 hover:text-destructive"
        >
          <Trash2 className="h-3.5 w-3.5 cursor-pointer" />
        </button>
      </div>

      {/* Top row: emoji + name + badges */}
      <div className="flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-muted text-xl">
          {emoji}
        </div>
        <div className="flex-1 min-w-0 pr-14">
          <p className="truncate text-sm font-semibold leading-tight text-foreground">
            {name}
          </p>
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
            <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
              {countBadge}
            </span>
            <span
              className={cn(
                'rounded-full px-2 py-0.5 text-xs font-medium',
                isActive
                  ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-400'
                  : 'bg-muted text-muted-foreground',
              )}
            >
              {isActive ? 'Active' : 'Inactive'}
            </span>
          </div>
        </div>
      </div>

      {/* Description */}
      {description && (
        <p className="line-clamp-2 text-xs leading-5 text-muted-foreground">
          {description}
        </p>
      )}

      {/* Bottom toggle row */}
      <div className="mt-auto flex items-center justify-between border-t border-border/60 pt-3">
        <span className="text-xs text-muted-foreground">
          {isActive ? activeLabel : inactiveLabel}
        </span>
        <Switch
          checked={isActive}
          onCheckedChange={onToggle}
          className="data-[state=checked]:bg-emerald-500 cursor-pointer"
        />
      </div>
    </div>
  );
}
