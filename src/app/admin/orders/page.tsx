'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { getAdminOrders } from '@/services/order';
import { Pagination } from '@/components/customer/Pagination';
import { usePagination } from '@/hooks/use-pagination';
import { OrderStatus, PaginationType } from '@/types';
import type { Order } from '@/types';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Search,
  Eye,
  MapPin,
  CreditCard,
  Package,
  User,
  CalendarDays,
  Clock,
  MessageSquare,
  RotateCcw,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { OrderTableSkeleton } from './_components/OrderTableSkeleton';

const STATUS_TABS: { key: OrderStatus | 'all'; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'placed', label: 'Placed' },
  { key: 'preparing', label: 'Preparing' },
  { key: 'ready', label: 'Ready' },
  { key: 'delivered', label: 'Delivered' },
  { key: 'cancelled', label: 'Cancelled' },
];

const isStatusTab = (value: string | null): value is OrderStatus | 'all' =>
  STATUS_TABS.some((tab) => tab.key === value);

function statusStyle(status: OrderStatus) {
  const map: Record<string, string> = {
    placed:
      'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
    preparing:
      'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
    ready: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
    delivered:
      'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
    cancelled: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  };
  return map[status] ?? 'bg-muted text-muted-foreground';
}

const orderNo = (id: string) => '#' + (id.split('-')[1] ?? id);

// ── Order Detail Modal (read-only for admin) ────────────────────────────────

function OrderDetailModal({
  order,
  open,
  onClose,
}: {
  order: Order | null;
  open: boolean;
  onClose: () => void;
}) {
  if (!order) return null;
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between pr-6">
            <span className="font-mono text-sm">
              Order {order.orderNumber ?? order.id}
            </span>
            <Badge
              className={cn(
                'text-[10px] border-0 font-semibold capitalize',
                statusStyle(order.status),
              )}
            >
              {order.status.replace(/_/g, ' ')}
            </Badge>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-5 mt-1">
          <div className="grid grid-cols-2 gap-3">
            <div className="flex items-start gap-2">
              <User className="h-4 w-4 mt-0.5 text-muted-foreground shrink-0" />
              <div>
                <p className="text-[11px] text-muted-foreground">
                  Customer name
                </p>
                <p className="font-medium text-xs">
                  {order.customerName ?? order.userId}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <CalendarDays className="h-4 w-4 mt-0.5 text-muted-foreground shrink-0" />
              <div>
                <p className="text-[11px] text-muted-foreground">Placed at</p>
                <p className="font-medium text-xs">
                  {new Date(order.createdAt).toLocaleString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2 col-span-2">
              <MapPin className="h-4 w-4 mt-0.5 text-muted-foreground shrink-0" />
              <div>
                <p className="text-[11px] text-muted-foreground">
                  Delivery address
                </p>
                <p className="font-medium text-xs">{order.address}</p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <CreditCard className="h-4 w-4 mt-0.5 text-muted-foreground shrink-0" />
              <div>
                <p className="text-[11px] text-muted-foreground">Payment</p>
                <p className="font-medium text-xs uppercase">
                  {order.paymentMethod}
                </p>
              </div>
            </div>
            {order.estimatedDelivery && (
              <div className="flex items-start gap-2">
                <Clock className="h-4 w-4 mt-0.5 text-muted-foreground shrink-0" />
                <div>
                  <p className="text-[11px] text-muted-foreground">
                    Est. delivery
                  </p>
                  <p className="font-medium text-xs">
                    {order.estimatedDelivery}
                  </p>
                </div>
              </div>
            )}
          </div>

          <Separator />

          {/* Special Instructions */}
          {order.specialInstructions && (
            <>
              <div className="flex items-start gap-2 rounded-xl bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 px-4 py-3">
                <MessageSquare className="h-4 w-4 mt-0.5 text-yellow-600 dark:text-yellow-400 shrink-0" />
                <div>
                  <p className="text-[11px] font-semibold text-yellow-700 dark:text-yellow-400 mb-0.5">
                    Special Instructions
                  </p>
                  <p className="text-xs text-yellow-800 dark:text-yellow-300 leading-relaxed">
                    {order.specialInstructions}
                  </p>
                </div>
              </div>
              <Separator />
            </>
          )}

          {/* Items */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Package className="h-4 w-4 text-muted-foreground" />
              <p className="text-sm font-semibold">
                Items ({order.items.length})
              </p>
            </div>
            <div className="space-y-2">
              {order.items.map(({ menuItem, quantity }, i) => (
                <div key={i} className="flex items-center justify-between">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="shrink-0 w-6 h-6 rounded-full bg-muted flex items-center justify-center text-[11px] font-bold text-muted-foreground">
                      {quantity}
                    </span>
                    <span className="truncate text-xs font-medium">
                      {menuItem.name}
                    </span>
                  </div>
                  <span className="text-xs font-semibold shrink-0 ml-4">
                    ${(menuItem.price * quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <Separator />

          <div className="space-y-1.5 text-sm">
            <div className="flex justify-between text-muted-foreground text-xs">
              <span>Subtotal</span>
              <span>${(order.total - order.deliveryFee).toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-muted-foreground text-xs">
              <span>Delivery fee</span>
              <span>${order.deliveryFee.toFixed(2)}</span>
            </div>
            <div className="flex justify-between font-bold text-base pt-1 border-t">
              <span>Total</span>
              <span>${order.total.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

const PAGE_SIZE = 8;

const emptyPagination: PaginationType = {
  totalItems: 0,
  totalPages: 1,
  currentPage: 1,
  next: null,
  prev: null,
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [pagination, setPagination] = useState<PaginationType>(emptyPagination);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const rawStatus = searchParams.get('status');
  // `?status=` and `?search=` are the filter sources of truth; the service sends both to the API.
  const tab: OrderStatus | 'all' = isStatusTab(rawStatus) ? rawStatus : 'all';
  const search = searchParams.get('search') ?? '';
  const hasActiveFilters = tab !== 'all' || search.length > 0;

  const updateQuery = (updates: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([key, value]) => {
      if (value) params.set(key, value);
      else params.delete(key);
    });
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const handleResetFilters = () =>
    updateQuery({ status: null, search: null, page: '1' });

  const { currentPage, totalPages, isPageChanging, handlePageChange } =
    usePagination(pagination, { scrollOnPageChange: false });

  useEffect(() => {
    let cancelled = false;

    const loadOrders = async () => {
      setIsLoading(true);
      try {
        const { orders: apiOrders, pagination: p } = await getAdminOrders({
          page: currentPage,
          pageSize: PAGE_SIZE,
          status: tab === 'all' ? undefined : tab,
          search: search || undefined,
        });
        if (cancelled) return;
        setOrders(apiOrders);
        setPagination(p ?? emptyPagination);
      } catch {
        // Keep current state if the request fails.
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    loadOrders();

    return () => {
      cancelled = true;
    };
  }, [currentPage, tab, search]);

  // Both `status` and `search` are filtered in the service (server action).
  const countFor = (key: OrderStatus | 'all') =>
    key === 'all'
      ? orders.length
      : orders.filter((o) => o.status === key).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Order Management</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          All platform orders
        </p>
      </div>

      {/* Search + reset */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search orders…"
            value={search}
            onChange={(e) =>
              updateQuery({ search: e.target.value || null, page: '1' })
            }
            className="pl-9 h-9 rounded-xl"
          />
        </div>
        {hasActiveFilters && (
          <Button
            variant="outline"
            size="sm"
            onClick={handleResetFilters}
            aria-label="Reset filters"
            title="Reset filters"
            className="h-9 rounded-md border-border/70 bg-background/80 px-3"
          >
            <RotateCcw className="mr-1.5 h-4 w-4" />
            Reset filters
          </Button>
        )}
      </div>

      {/* Status tabs */}
      <div className="flex gap-1 overflow-x-auto pb-1">
        {STATUS_TABS.map(({ key, label }) => (
          <button
            key={key}
            onClick={() =>
              updateQuery({ status: key === 'all' ? null : key, page: '1' })
            }
            className={cn(
              'shrink-0 px-3.5 py-1.5 rounded-xl text-xs font-medium transition-all',
              tab === key
                ? 'bg-primary text-white shadow-sm'
                : 'bg-muted text-muted-foreground hover:text-foreground',
            )}
          >
            {label}
            <span className="ml-1.5 opacity-70">({countFor(key)})</span>
          </button>
        ))}
      </div>

      {/* Table */}
      {isLoading ? (
        <OrderTableSkeleton rows={PAGE_SIZE} />
      ) : (
      <div className="rounded-2xl border bg-card shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-xs text-muted-foreground border-b bg-muted/40">
                <th className="text-left px-5 py-3 font-medium">No.</th>
                <th className="text-left px-5 py-3 font-medium">Order ID</th>
                <th className="text-left px-5 py-3 font-medium">Restaurant</th>
                <th className="text-left px-5 py-3 font-medium">Date</th>
                <th className="text-left px-5 py-3 font-medium">Items</th>
                <th className="text-left px-5 py-3 font-medium">Total</th>
                <th className="text-left px-5 py-3 font-medium">Status</th>
                <th className="text-left px-5 py-3 font-medium">View</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr
                  key={order.id}
                  className="border-b last:border-0 hover:bg-muted/30 transition-colors"
                >
                  <td className="px-5 py-3.5">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-primary/10 text-primary text-[11px] font-black tracking-wide border border-primary/20 whitespace-nowrap">
                      {orderNo(order.id)}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 font-mono text-xs text-muted-foreground">
                    {order.orderNumber ?? order.id}
                  </td>
                  <td className="px-5 py-3.5 font-medium">
                    {order.restaurantName}
                  </td>
                  <td className="px-5 py-3.5 text-muted-foreground text-xs">
                    {new Date(order.createdAt).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </td>
                  <td className="px-5 py-3.5 text-muted-foreground text-xs">
                    {order.items
                      .map((item) => item.menuItem.name)
                      .filter(Boolean)
                      .join(', ')}
                  </td>
                  <td className="px-5 py-3.5 font-semibold">
                    ${order.total.toFixed(2)}
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={cn(
                        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize',
                        statusStyle(order.status),
                      )}
                    >
                      {order.status.replace(/_/g, ' ')}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-7 px-3 rounded-lg gap-1.5 text-xs"
                      onClick={() => setSelectedOrder(order)}
                    >
                      <Eye className="h-3.5 w-3.5" />
                      View
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {orders.length === 0 && (
          <p className="text-center text-sm text-muted-foreground py-12">
            No orders found.
          </p>
        )}
      </div>
      )}

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={handlePageChange}
        disabled={isPageChanging}
        className="mt-2"
      />

      {/* Order Detail Modal */}
      <OrderDetailModal
        order={selectedOrder}
        open={!!selectedOrder}
        onClose={() => setSelectedOrder(null)}
      />
    </div>
  );
}
