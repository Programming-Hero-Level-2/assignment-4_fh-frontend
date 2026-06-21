'use client';

import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import type { OrderDetails, OrderSummary } from '@/types/order';
import { getOrderDetails } from '@/services/order';
import { OrderTimeline } from '@/components/customer/OrderTimeline';
import type { OrderStatus } from '@/types';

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

const formatMoney = (value: number | null | undefined): string =>
  Number(value ?? 0).toFixed(2);

const normalizeOrderStatus = (value: string | undefined): OrderStatus => {
  switch (value?.toLowerCase()) {
    case 'placed':
    case 'preparing':
    case 'ready':
    case 'delivered':
    case 'cancelled':
      return value.toLowerCase() as OrderStatus;
    default:
      return 'placed';
  }
};

type OrderDetailsDisplay = OrderDetails & {
  restaurantName?: string;
  totalAmount?: number;
  provider?: {
    name?: string;
  };
  restaurant?: {
    name?: string;
  };
};

const getRestaurantName = (order: OrderDetailsDisplay): string =>
  order.provider?.name ??
  order.restaurantName ??
  order.restaurant?.name ??
  'Restaurant';

const getOrderTotal = (order: OrderDetailsDisplay): number =>
  Number(order.total ?? order.totalAmount ?? 0);

type OrderDetailsModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  order: OrderSummary | null;
};

type OrderItemDisplay = {
  name?: string;
  itemName?: string;
  title?: string;
  meal?: {
    name?: string;
    itemName?: string;
    title?: string;
    price?: number;
  };
  menuItem?: {
    name?: string;
    itemName?: string;
    title?: string;
    price?: number;
  };
  price?: number;
};

const getItemName = (item: OrderItemDisplay): string =>
  item.meal?.name ??
  item.meal?.itemName ??
  item.meal?.title ??
  item.menuItem?.name ??
  item.menuItem?.itemName ??
  item.menuItem?.title ??
  item.itemName ??
  item.title ??
  item.name ??
  'Item';

const getItemPrice = (item: OrderItemDisplay): number =>
  Number(item.menuItem?.price ?? item.price ?? 0);

export function OrderDetailsModal({
  open,
  onOpenChange,
  order,
}: OrderDetailsModalProps) {
  const [details, setDetails] = useState<OrderDetails | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    async function loadOrderDetails() {
      if (!open || !order) return;

      if (order.items.length > 0) {
        setDetails(order as OrderDetails);
        setError(null);
        return;
      }

      setIsLoading(true);
      setError(null);

      const response = await getOrderDetails(order.id);

      if (!mounted) return;

      if (!response.success) {
        setError(response.message);
        setDetails(order as OrderDetails);
      } else {
        setDetails(response.data);
      }

      setIsLoading(false);
    }

    loadOrderDetails();

    return () => {
      mounted = false;
    };
  }, [open, order]);

  useEffect(() => {
    if (!open) {
      setDetails(null);
      setError(null);
      setIsLoading(false);
    }
  }, [open]);

  const visibleOrder = details ?? order;
  const displayOrder = visibleOrder as OrderDetailsDisplay | null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between gap-3 pr-8">
            <span>Order {visibleOrder?.id ?? 'Details'}</span>
            {visibleOrder && (
              <Badge
                className={`border-0 ${statusColors[normalizeOrderStatus(visibleOrder.status)]}`}
              >
                {normalizeOrderStatus(visibleOrder.status).replace(/_/g, ' ')}
              </Badge>
            )}
          </DialogTitle>
        </DialogHeader>

        {isLoading && !visibleOrder ? (
          <div className="space-y-4">
            <Skeleton className="h-12 w-full rounded-xl" />
            <Skeleton className="h-48 w-full rounded-xl" />
            <Skeleton className="h-12 w-full rounded-xl" />
          </div>
        ) : visibleOrder ? (
          <div className="space-y-5">
            <div className="grid gap-3 rounded-2xl border bg-muted/30 p-4 sm:grid-cols-3">
              <div>
                <p className="text-[11px] uppercase tracking-wide text-muted-foreground">
                  Order ID
                </p>
                <p className="font-mono text-sm">
                  {(order as { orderNumber?: string }).orderNumber}
                </p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-wide text-muted-foreground">
                  Restaurant
                </p>
                <p className="text-sm font-medium">
                  {displayOrder
                    ? getRestaurantName(displayOrder)
                    : 'Restaurant'}
                </p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-wide text-muted-foreground">
                  Total Amount
                </p>
                <p className="text-sm font-semibold text-primary">
                  ${formatMoney(displayOrder ? getOrderTotal(displayOrder) : 0)}
                </p>
              </div>
            </div>

            {error && (
              <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-700 dark:border-amber-900/40 dark:bg-amber-950/30 dark:text-amber-300">
                {error}
              </p>
            )}

            <div className="rounded-2xl border overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Item</TableHead>
                    <TableHead className="text-right">Quantity</TableHead>
                    <TableHead className="text-right">Price</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {visibleOrder.items.map((item, index) => {
                    const unitPrice = getItemPrice(item);
                    const lineTotal = unitPrice * item.quantity;

                    return (
                      <TableRow key={`${getItemName(item)}-${index}`}>
                        <TableCell className="font-medium">
                          {getItemName(item)}
                        </TableCell>
                        <TableCell className="text-right">
                          {item.quantity}
                        </TableCell>
                        <TableCell className="text-right">
                          ${unitPrice.toFixed(2)}
                        </TableCell>
                        <TableCell className="text-right font-medium">
                          ${lineTotal.toFixed(2)}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>

            <div className="grid gap-3 rounded-2xl border bg-card p-4 sm:grid-cols-2">
              <div>
                <p className="text-[11px] uppercase tracking-wide text-muted-foreground">
                  Status
                </p>
                <p className="text-sm font-medium">{visibleOrder.status}</p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-wide text-muted-foreground">
                  Placed On
                </p>
                <p className="text-sm font-medium">
                  {new Date(visibleOrder.createdAt).toLocaleString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </div>
            </div>

            <div className="rounded-2xl border bg-muted/20 p-4">
              <div className="mb-3 flex items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] uppercase tracking-wide text-muted-foreground">
                    Order Progress
                  </p>
                  <p className="text-sm font-medium text-foreground">
                    Step status overview
                  </p>
                </div>
                <Badge
                  className={`border-0 ${statusColors[normalizeOrderStatus(visibleOrder.status)]}`}
                >
                  {normalizeOrderStatus(visibleOrder.status).replace(/_/g, ' ')}
                </Badge>
              </div>
              <OrderTimeline
                status={normalizeOrderStatus(visibleOrder.status)}
              />
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2 py-10 text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            Loading order details...
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
