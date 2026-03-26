'use client';

import { useState } from 'react';
import { mockOrders } from '@/data/mock-data';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Search,
  Clock,
  Filter,
  Eye,
  MapPin,
  CreditCard,
  Package,
  User,
  CalendarDays,
  MessageSquare,
} from 'lucide-react';
import type { Order, OrderStatus } from '@/types';

const STATUS_TABS: { label: string; value: OrderStatus | 'all' }[] = [
  { label: 'All', value: 'all' },
  { label: 'Placed', value: 'placed' },
  { label: 'Preparing', value: 'preparing' },
  { label: 'Ready', value: 'ready' },
  { label: 'Delivered', value: 'delivered' },
  { label: 'Cancelled', value: 'cancelled' },
];

const statusColors: Record<OrderStatus, string> = {
  placed:
    'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  preparing:
    'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
  ready: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  delivered:
    'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  cancelled: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
};

const nextStatus: Partial<Record<OrderStatus, OrderStatus>> = {
  placed: 'preparing',
  preparing: 'ready',
  ready: 'delivered',
};

const nextStatusLabels: Partial<Record<OrderStatus, string>> = {
  placed: 'Start Preparing',
  preparing: 'Mark Ready',
  ready: 'Mark Delivered',
};

const orderNo = (id: string) => '#' + (id.split('-')[1] ?? id);

// ── Order Detail Modal ────────────────────────────────────────────────────────

function OrderDetailModal({
  order,
  open,
  onClose,
  onUpdateStatus,
}: {
  order: Order | null;
  open: boolean;
  onClose: () => void;
  onUpdateStatus: (id: string, status: OrderStatus) => void;
}) {
  if (!order) return null;
  const next = nextStatus[order.status];

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between pr-6">
            <span className="font-mono text-sm">Order {order.id}</span>
            <Badge
              className={`text-[10px] border-0 font-semibold capitalize ${statusColors[order.status]}`}
            >
              {order.status.replace(/_/g, ' ')}
            </Badge>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-5 mt-1">
          {/* Meta */}
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="flex items-start gap-2">
              <User className="h-4 w-4 mt-0.5 text-muted-foreground shrink-0" />
              <div>
                <p className="text-[11px] text-muted-foreground">Customer ID</p>
                <p className="font-medium text-xs">{order.userId}</p>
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
                Order Items ({order.items.length})
              </p>
            </div>
            <div className="space-y-2">
              {order.items.map(({ menuItem, quantity }, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between text-sm"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="shrink-0 w-6 h-6 rounded-full bg-muted flex items-center justify-center text-[11px] font-bold text-muted-foreground">
                      {quantity}
                    </span>
                    <span className="truncate text-xs font-medium">
                      {menuItem.name}
                    </span>
                  </div>
                  <span className="text-xs font-semibold text-foreground shrink-0 ml-4">
                    ${(menuItem.price * quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <Separator />

          {/* Totals */}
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

          {/* Update action */}
          {next && (
            <Button
              className="w-full rounded-xl bg-primary hover:bg-primary/90 text-white font-semibold"
              onClick={() => {
                onUpdateStatus(order.id, next);
                onClose();
              }}
            >
              {nextStatusLabels[order.status]}
            </Button>
          )}
          {order.status === 'delivered' && (
            <p className="text-center text-sm text-green-600 font-medium">
              ✓ Order completed
            </p>
          )}
          {order.status === 'cancelled' && (
            <p className="text-center text-sm text-red-500 font-medium">
              ✗ Order cancelled
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ── Page ─────────────────────────────────────────────────────────────────────

export default function ProviderOrdersPage() {
  const [activeTab, setActiveTab] = useState<OrderStatus | 'all'>('all');
  const [search, setSearch] = useState('');
  const [orders, setOrders] = useState(mockOrders);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const filtered = orders.filter((o) => {
    if (activeTab !== 'all' && o.status !== activeTab) return false;
    if (
      search &&
      !o.id.toLowerCase().includes(search.toLowerCase()) &&
      !o.restaurantName.toLowerCase().includes(search.toLowerCase())
    )
      return false;
    return true;
  });

  const updateStatus = (id: string, status: OrderStatus) => {
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)));
    setSelectedOrder((prev) => (prev?.id === id ? { ...prev, status } : prev));
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Order Management</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Manage and update your restaurant orders
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
        {STATUS_TABS.map(({ label, value }) => {
          const count =
            value === 'all'
              ? orders.length
              : orders.filter((o) => o.status === value).length;
          return (
            <button
              key={value}
              onClick={() => setActiveTab(value)}
              className={`shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                activeTab === value
                  ? 'bg-primary text-white shadow-sm'
                  : 'bg-card border text-muted-foreground hover:text-foreground hover:border-primary/30'
              }`}
            >
              {label}
              {count > 0 && (
                <span
                  className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                    activeTab === value
                      ? 'bg-white/20 text-white'
                      : 'bg-muted text-muted-foreground'
                  }`}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Search + Filter */}
      <div className="flex gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order ID..."
            className="pl-9 h-9 rounded-xl"
          />
        </div>
        <Button variant="outline" size="sm" className="gap-2 rounded-xl h-9">
          <Filter className="h-4 w-4" /> Filter
        </Button>
      </div>

      {/* Orders Table */}
      <div className="rounded-2xl border bg-card shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/30">
                {[
                  'No.',
                  'Order ID',
                  'Items',
                  'Amount',
                  'Address',
                  'Status',
                  'Time',
                  'Action',
                  '',
                ].map((h) => (
                  <th
                    key={h}
                    className="text-left text-xs font-semibold text-muted-foreground px-5 py-3 whitespace-nowrap"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={9}
                    className="px-5 py-12 text-center text-muted-foreground"
                  >
                    No orders found
                  </td>
                </tr>
              ) : (
                filtered.map((order) => (
                  <tr
                    key={order.id}
                    className="border-b last:border-0 hover:bg-muted/20 transition-colors"
                  >
                    <td className="px-5 py-4">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-primary/10 text-primary text-[11px] font-black tracking-wide border border-primary/20 whitespace-nowrap">
                        {orderNo(order.id)}
                      </span>
                    </td>
                    <td className="px-5 py-4 font-mono text-xs font-bold text-foreground whitespace-nowrap">
                      {order.id}
                    </td>
                    <td className="px-5 py-4 text-muted-foreground">
                      <div className="flex flex-col gap-0.5">
                        {order.items
                          .slice(0, 2)
                          .map(({ menuItem, quantity }, i) => (
                            <span key={i} className="text-xs">
                              {quantity}× {menuItem.name}
                            </span>
                          ))}
                        {order.items.length > 2 && (
                          <span className="text-xs text-muted-foreground">
                            +{order.items.length - 2} more
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-4 font-bold text-foreground whitespace-nowrap">
                      ${order.total.toFixed(2)}
                    </td>
                    <td className="px-5 py-4 text-muted-foreground text-xs max-w-35 truncate">
                      {order.address}
                    </td>
                    <td className="px-5 py-4">
                      <Badge
                        className={`text-[10px] border-0 font-medium whitespace-nowrap ${statusColors[order.status]}`}
                      >
                        {order.status.replace(/_/g, ' ')}
                      </Badge>
                    </td>
                    <td className="px-5 py-4 text-muted-foreground text-xs whitespace-nowrap">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {new Date(order.createdAt).toLocaleTimeString('en-US', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      {nextStatus[order.status] ? (
                        <Button
                          size="sm"
                          className="text-xs h-7 px-3 rounded-lg bg-primary hover:bg-primary/90 text-white whitespace-nowrap"
                          onClick={() =>
                            updateStatus(order.id, nextStatus[order.status]!)
                          }
                        >
                          {nextStatusLabels[order.status]}
                        </Button>
                      ) : order.status === 'delivered' ? (
                        <span className="text-xs text-green-600 font-medium">
                          ✓ Completed
                        </span>
                      ) : order.status === 'cancelled' ? (
                        <span className="text-xs text-red-500 font-medium">
                          ✗ Cancelled
                        </span>
                      ) : null}
                    </td>
                    <td className="px-5 py-4">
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
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Detail Modal */}
      <OrderDetailModal
        order={
          selectedOrder
            ? (orders.find((o) => o.id === selectedOrder.id) ?? null)
            : null
        }
        open={!!selectedOrder}
        onClose={() => setSelectedOrder(null)}
        onUpdateStatus={updateStatus}
      />
    </div>
  );
}
