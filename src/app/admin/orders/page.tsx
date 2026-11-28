'use client';

import { useEffect, useState, useMemo } from 'react';
import { getAdminOrders } from '@/services/order';
import { OrderStatus } from '@/types';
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
} from 'lucide-react';
import { cn } from '@/lib/utils';

const STATUS_TABS: { key: OrderStatus | 'all'; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'placed', label: 'Placed' },
  { key: 'preparing', label: 'Preparing' },
  { key: 'ready', label: 'Ready' },
  { key: 'delivered', label: 'Delivered' },
  { key: 'cancelled', label: 'Cancelled' },
];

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

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState<OrderStatus | 'all'>('all');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  useEffect(() => {
    let cancelled = false;

    const loadOrders = async () => {
      try {
        const { orders: apiOrders } = await getAdminOrders({
          page: 1,
          pageSize: 100,
        });
        if (cancelled) return;
        setOrders(apiOrders);
      } catch {
        // Keep current state if the request fails.
      }
    };

    loadOrders();

    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(
    () =>
      orders.filter((o) => {
        const q = search.toLowerCase();
        const matchSearch =
          o.id.toLowerCase().includes(q) ||
          o.restaurantName.toLowerCase().includes(q) ||
          o.userId.toLowerCase().includes(q);
        const matchTab = tab === 'all' || o.status === tab;
        return matchSearch && matchTab;
      }),
    [search, tab, orders],
  );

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

      {/* Search */}
      <div className="relative max-w-xs">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search orders…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9 h-9 rounded-xl"
        />
      </div>

      {/* Status tabs */}
      <div className="flex gap-1 overflow-x-auto pb-1">
        {STATUS_TABS.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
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
              {filtered.map((order) => (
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
        {filtered.length === 0 && (
          <p className="text-center text-sm text-muted-foreground py-12">
            No orders found.
          </p>
        )}
      </div>

      {/* Order Detail Modal */}
      <OrderDetailModal
        order={selectedOrder}
        open={!!selectedOrder}
        onClose={() => setSelectedOrder(null)}
      />
    </div>
  );
}
