'use client';

import { Users } from 'lucide-react';
import { getRoleMeta, ROLES, RoleFilter } from './role-meta';

export type Counts = Record<RoleFilter, number>;

export function UserRoleSummary({ counts }: { counts: Counts }) {
  return (
    <div className="flex flex-wrap gap-3">
      {ROLES.map((r) => {
        const meta = r !== 'all' ? getRoleMeta(r) : null;
        return (
          <div
            key={r}
            className="flex items-center gap-2 rounded-xl border bg-card px-4 py-2.5 shadow-sm"
          >
            {meta ? (
              <meta.icon className={`h-4 w-4 ${meta.color}`} />
            ) : (
              <Users className="h-4 w-4 text-muted-foreground" />
            )}
            <span className="text-sm font-semibold text-foreground">
              {counts[r]}
            </span>
            <span className="text-xs text-muted-foreground capitalize">
              {r === 'all' ? 'Total' : meta?.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}

UserRoleSummary.displayName = 'UserRoleSummary';
