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
    <div className="group rounded-2xl border bg-card p-5 flex flex-col gap-3 hover:shadow-md transition-shadow relative">
      {/* Hover action buttons – top-right */}
      <div className="absolute top-3 right-3 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={onEdit}
          className="h-7 w-7 rounded-lg bg-background border flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary transition-colors"
        >
          <Pencil className="h-3.5 w-3.5" />
        </button>
        <button
          onClick={onDelete}
          className="h-7 w-7 rounded-lg bg-background border flex items-center justify-center text-muted-foreground hover:text-destructive hover:border-destructive transition-colors"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Top row: emoji + name + badges */}
      <div className="flex items-start gap-3">
        <div className="h-11 w-11 rounded-xl bg-primary/10 flex items-center justify-center text-2xl shrink-0">
          {emoji}
        </div>
        <div className="flex-1 min-w-0 pr-14">
          <p className="font-semibold leading-tight truncate">{name}</p>
          <div className="flex items-center gap-1.5 mt-1 flex-wrap">
            <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-primary/10 text-primary">
              {countBadge}
            </span>
            <span
              className={cn(
                'text-xs font-medium px-2 py-0.5 rounded-full',
                isActive
                  ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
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
        <p className="text-xs text-muted-foreground line-clamp-2">
          {description}
        </p>
      )}

      {/* Bottom toggle row */}
      <div className="flex items-center justify-between pt-1 border-t mt-auto">
        <span className="text-xs text-muted-foreground">
          {isActive ? activeLabel : inactiveLabel}
        </span>
        <Switch
          checked={isActive}
          onCheckedChange={onToggle}
          className="data-[state=checked]:bg-emerald-500"
        />
      </div>
    </div>
  );
}
