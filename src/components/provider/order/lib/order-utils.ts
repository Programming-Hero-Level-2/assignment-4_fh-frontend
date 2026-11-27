import type { Address } from '@/types/address';
import type { ProviderOrderStatusPayload } from '@/types/order';

/**
 * The provider orders endpoint returns the API casing (`PLACED`, `DELIVERING`,
 * …). This is the lowercase display union; note it has no `ready` state — the
 * provider flow is placed → preparing → delivering → delivered.
 */
export type ProviderOrderStatus =
  | 'placed'
  | 'preparing'
  | 'delivering'
  | 'delivered'
  | 'cancelled';

export type ProviderOrderItem = {
  name: string;
  quantity: number;
};

export type ProviderOrder = {
  id: string;
  orderNumber: string;
  customerName: string;
  items: ProviderOrderItem[];
  total: number;
  status: ProviderOrderStatus;
  createdAt: string;
  address: string;
  phone: string;
  note: string | null;
  paymentMethod: string;
  paymentStatus: string | null;
};

type RawOrderItem = {
  menuItem?: { name?: string };
  name?: string;
  quantity?: number;
};

type RawProviderOrder = {
  id?: string;
  orderId?: string;
  customerName?: string;
  user?: { name?: string };
  phone?: string;
  note?: string | null;
  total?: number;
  totalAmount?: number;
  status?: string;
  createdAt?: string;
  address?: string | Address;
  deliveryAddress?: string;
  paymentMethod?: string;
  paymentStatus?: string;
  items?: RawOrderItem[];
};

const STATUS_MAP: Record<string, ProviderOrderStatus> = {
  placed: 'placed',
  preparing: 'preparing',
  // `ready` belongs to the customer/admin flow; fold it into preparing here.
  ready: 'preparing',
  delivering: 'delivering',
  delivered: 'delivered',
  cancelled: 'cancelled',
};

export const statusLabels: Record<ProviderOrderStatus, string> = {
  placed: 'Placed',
  preparing: 'Preparing',
  delivering: 'Delivering',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

export const statusColors: Record<ProviderOrderStatus, string> = {
  placed:
    'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  preparing:
    'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
  delivering: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  delivered:
    'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  cancelled: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
};

export const normalizeOrderStatus = (value?: string): ProviderOrderStatus =>
  STATUS_MAP[value?.trim().toLowerCase() ?? ''] ?? 'placed';

/** The single forward transition offered per status (null = terminal). */
export const nextOrderStatus: Partial<
  Record<ProviderOrderStatus, ProviderOrderStatus>
> = {
  placed: 'preparing',
  preparing: 'delivering',
  delivering: 'delivered',
};

export const nextStatusLabels: Partial<
  Record<ProviderOrderStatus, string>
> = {
  placed: 'Start Preparing',
  preparing: 'Mark Delivering',
  delivering: 'Mark Delivered',
};

export const canCancelOrder = (status: ProviderOrderStatus): boolean =>
  status === 'placed' || status === 'preparing' || status === 'delivering';

export const toApiOrderStatus = (
  status: ProviderOrderStatus,
): ProviderOrderStatusPayload =>
  status.toUpperCase() as ProviderOrderStatusPayload;

const normalizeAddress = (value?: string | Address): string => {
  if (!value) return '—';
  if (typeof value === 'string') return value || '—';

  return (
    [value.addressLine, value.area, value.city].filter(Boolean).join(', ') || '—'
  );
};

const formatOrderNumber = (id: string, orderId?: string): string => {
  const source = orderId || id;
  if (!source) return '—';
  if (source.startsWith('#')) return source;

  return `#${source.split('-')[1] ?? source}`;
};

export const normalizeProviderOrder = (raw: RawProviderOrder): ProviderOrder => {
  const items = Array.isArray(raw.items) ? raw.items : [];

  return {
    id: raw.id ?? raw.orderId ?? '',
    orderNumber: formatOrderNumber(raw.id ?? '', raw.orderId),
    customerName: raw.customerName ?? raw.user?.name ?? 'Unknown customer',
    items: items.map((item) => ({
      name: item.menuItem?.name ?? item.name ?? 'Item',
      quantity: Number(item.quantity ?? 0),
    })),
    total: Number(raw.total ?? raw.totalAmount ?? 0),
    status: normalizeOrderStatus(raw.status),
    createdAt: raw.createdAt ?? '',
    address: normalizeAddress(raw.address ?? raw.deliveryAddress),
    phone: raw.phone ?? '',
    note: raw.note ?? null,
    paymentMethod: raw.paymentMethod ?? '—',
    paymentStatus: raw.paymentStatus ?? null,
  };
};

export const normalizeProviderOrders = (rows: unknown): ProviderOrder[] =>
  Array.isArray(rows)
    ? rows.map((row) => normalizeProviderOrder(row as RawProviderOrder))
    : [];
