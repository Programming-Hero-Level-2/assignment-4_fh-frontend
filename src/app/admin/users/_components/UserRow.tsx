'use client';

import { Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { User } from '@/types';
import { getRoleMeta } from './role-meta';

export function UserRow({
  user,
  active,
  onToggleStatus,
  onEdit,
  onDelete,
}: {
  user: User;
  active: boolean;
  onToggleStatus: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const meta = getRoleMeta(user.role);
  const Icon = meta.icon;
  const initials = user.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <tr className="border-b last:border-0 hover:bg-muted/30 transition-colors">
      <td className="px-5 py-3.5">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-full bg-primary/15 text-primary text-xs font-bold flex items-center justify-center shrink-0">
            {initials}
          </div>
          <div>
            <p className="font-medium leading-tight">{user.name}</p>
            <p className="text-xs text-muted-foreground">{user.email}</p>
          </div>
        </div>
      </td>
      <td className="px-5 py-3.5 text-muted-foreground text-xs">
        {user.phone}
      </td>
      <td className="px-5 py-3.5">
        <span
          className={cn(
            'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium',
            meta.bg,
            meta.color,
          )}
        >
          <Icon className="h-3 w-3" />
          {meta.label}
        </span>
      </td>
      <td className="px-5 py-3.5 text-muted-foreground">
        {user.orderCount ?? 0}
      </td>
      <td className="px-5 py-3.5 text-muted-foreground text-xs">
        {new Date(user.createdAt).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        })}
      </td>
      <td className="px-5 py-3.5">
        <button
          onClick={onToggleStatus}
          className={cn(
            'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium transition-all',
            active
              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
              : 'bg-muted text-muted-foreground',
          )}
        >
          <span
            className={cn(
              'h-1.5 w-1.5 rounded-full',
              active ? 'bg-emerald-500' : 'bg-muted-foreground',
            )}
          />
          {active ? 'Active' : 'Inactive'}
        </button>
      </td>
      <td className="px-5 py-3.5">
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 rounded-lg"
            onClick={onEdit}
          >
            <Pencil className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 rounded-lg text-destructive/60 hover:text-destructive hover:bg-destructive/10"
            onClick={onDelete}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      </td>
    </tr>
  );
}

UserRow.displayName = 'UserRow';
