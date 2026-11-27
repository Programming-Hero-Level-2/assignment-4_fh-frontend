import type { ProviderOrderStatusPayload } from '@/types/order';

/**
 * The provider orders endpoint only accepts these statuses (`DELIVERING` is not
 * in its enum — the provider flow is placed → preparing → ready → delivered).
 * The URL mirrors the API casing so `?status=READY` is readable and shareable.
 */
export const ORDER_STATUS_FILTERS = [
  'ALL',
  'PLACED',
  'PREPARING',
  'READY',
  'DELIVERED',
  'CANCELLED',
] as const;

export type OrderStatusFilter = (typeof ORDER_STATUS_FILTERS)[number];

export const ORDER_STATUS_FILTER_LABELS: Record<OrderStatusFilter, string> = {
  ALL: 'All',
  PLACED: 'Placed',
  PREPARING: 'Preparing',
  READY: 'Ready',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled',
};

export function normalizeOrderStatusFilter(
  value: string | null | undefined,
): OrderStatusFilter {
  const normalized = value?.trim().toUpperCase();

  if (!normalized) {
    return 'ALL';
  }

  return (ORDER_STATUS_FILTERS as readonly string[]).includes(normalized)
    ? (normalized as OrderStatusFilter)
    : 'ALL';
}

export function orderStatusFilterToApi(
  filter: OrderStatusFilter,
): ProviderOrderStatusPayload | undefined {
  return filter === 'ALL' ? undefined : filter;
}

export function parsePositivePage(
  value: string | null | undefined,
  fallback: number,
) {
  const parsed = Number(value);

  if (!Number.isFinite(parsed) || parsed <= 0) {
    return fallback;
  }

  return Math.floor(parsed);
}
