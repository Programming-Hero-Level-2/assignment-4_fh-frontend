'use client';

import { CalendarDays, ShoppingBag, Star } from 'lucide-react';

const stats = [
  {
    icon: CalendarDays,
    label: 'Member Since',
    value: 'Jan 2024',
  },
  { icon: ShoppingBag, label: 'Total Orders', value: '1,248' },
  { icon: Star, label: 'Rating', value: '4.8 / 5' },
] as const;

export function ProviderRestaurantStats() {
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {stats.map(({ icon: Icon, label, value }) => (
        <div
          key={label}
          className="rounded-xl border bg-muted/40 p-3 text-center"
        >
          <Icon className="mx-auto h-4 w-4 text-muted-foreground" />
          <p className="mt-2 text-sm font-semibold text-foreground">{value}</p>
          <p className="text-[11px] text-muted-foreground">{label}</p>
        </div>
      ))}
    </div>
  );
}

ProviderRestaurantStats.displayName = 'ProviderRestaurantStats';
