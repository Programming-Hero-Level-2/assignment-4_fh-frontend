'use client';

import { CalendarDays, ShoppingBag, Star } from 'lucide-react';

export function ProviderRestaurantStats({ createdAt }: { createdAt: string }) {
  const memberSince = createdAt
    ? new Date(createdAt).toLocaleDateString(undefined, {
        month: 'short',
        year: 'numeric',
      })
    : 'Unknown';

  return (
    <div className="grid gap-3 sm:grid-cols-3">
      <ProviderRestaurantStatsCard
        icon={CalendarDays}
        label="Member Since"
        value={memberSince}
      />
      <ProviderRestaurantStatsCard
        icon={ShoppingBag}
        label="Total Orders"
        value="1,248"
      />
      <ProviderRestaurantStatsCard icon={Star} label="Rating" value="4.8 / 5" />
    </div>
  );
}

ProviderRestaurantStats.displayName = 'ProviderRestaurantStats';

interface ProviderRestaurantStatsCardProps {
  icon: React.ElementType;
  label: string;
  value: string;
}
const ProviderRestaurantStatsCard = ({
  icon: Icon,
  label,
  value,
}: ProviderRestaurantStatsCardProps) => {
  return (
    <div key={label} className="rounded-xl border bg-muted/40 p-3 text-center">
      <Icon className="mx-auto h-4 w-4 text-muted-foreground" />
      <p className="mt-2 text-sm font-semibold text-foreground">{value}</p>
      <p className="text-[11px] text-muted-foreground">{label}</p>
    </div>
  );
};

ProviderRestaurantStatsCard.displayName = 'ProviderRestaurantStatsCard';
