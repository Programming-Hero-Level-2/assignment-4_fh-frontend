'use client';

import type { MealStats } from '../lib/types';

type ProviderMealsSummaryProps = {
  stats: MealStats;
};

const summaryCards = [
  { key: 'totalItems', label: 'Total Items' },
  { key: 'categories', label: 'Categories' },
  { key: 'vegItems', label: 'Veg Items' },
  { key: 'bestSellers', label: 'Best Sellers' },
] as const;

export function ProviderMealsSummary({ stats }: ProviderMealsSummaryProps) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {summaryCards.map(({ key, label }) => (
        <div key={key} className="rounded-xl border bg-card p-4 text-center">
          <p className="text-2xl font-black text-foreground">{stats[key]}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">{label}</p>
        </div>
      ))}
    </div>
  );
}

ProviderMealsSummary.displayName = 'ProviderMealsSummary';
