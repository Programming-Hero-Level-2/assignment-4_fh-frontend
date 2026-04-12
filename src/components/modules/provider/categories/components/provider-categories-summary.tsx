'use client';

import type { ReactNode } from 'react';
import { Tag, UtensilsCrossed } from 'lucide-react';

type SummaryItem = {
  label: string;
  value: number;
  icon: ReactNode;
  className: string;
};

type ProviderCategoriesSummaryProps = {
  total: number;
  active: number;
  inactive: number;
};

export function ProviderCategoriesSummary({
  total,
  active,
  inactive,
}: ProviderCategoriesSummaryProps) {
  const items: SummaryItem[] = [
    {
      label: 'Categories',
      value: total,
      icon: <Tag className="h-4 w-4 text-muted-foreground" />,
      className: 'text-muted-foreground',
    },
    {
      label: 'Visible',
      value: active,
      icon: <UtensilsCrossed className="h-4 w-4 text-primary" />,
      className: 'text-primary',
    },
    {
      label: 'Active',
      value: active,
      icon: (
        <span className="inline-block h-2 w-2 rounded-full bg-emerald-500" />
      ),
      className: 'text-emerald-600 dark:text-emerald-400',
    },
    {
      label: 'Inactive',
      value: inactive,
      icon: (
        <span className="inline-block h-2 w-2 rounded-full bg-muted-foreground" />
      ),
      className: 'text-rose-500',
    },
  ];

  return (
    <div className="flex flex-wrap gap-3">
      {items.map((item) => (
        <div
          key={item.label}
          className="flex items-center gap-2 rounded-xl border bg-card px-4 py-2.5 shadow-sm"
        >
          {item.icon}
          <span className={`text-sm font-semibold ${item.className}`}>
            {item.value}
          </span>
          <span className="text-xs text-muted-foreground">{item.label}</span>
        </div>
      ))}
    </div>
  );
}
