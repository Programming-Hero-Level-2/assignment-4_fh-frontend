'use client';

import { useMemo, useState, useTransition } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Clock3, Eye, ShoppingBag, UtensilsCrossed } from 'lucide-react';

import { Pagination } from '@/components/customer/Pagination';
import { OrderDetailsModal } from '@/components/customer/OrderDetailsModal';
import { Container } from '@/components/shared/Container';
import { AppModal } from '@/components/shared/AppModal';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import type { OrderStatus, PaginationType } from '@/types';
import type { Order } from '@/types';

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

const statusLabels: Record<OrderStatus, string> = {
  placed: 'Placed',
  preparing: 'Preparing',
  ready: 'Ready for Pickup',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

const ORDERS_PER_PAGE = 10;

const formatOrderId = (id: string) => `#${id.split('-')[1] ?? id}`;
const formatMoney = (value: number | null | undefined): string =>
  Number(value ?? 0).toFixed(2);

type OrderListDisplay = Order & {
  orderId?: string;
  totalAmount?: number;
  createdAt?: string;
  status?: string;
};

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

const getOrderId = (order: OrderListDisplay): string =>
  order.orderId ?? order.id;
const getOrderDate = (order: OrderListDisplay): string =>
  order.createdAt ?? new Date().toISOString();
const getOrderTotal = (order: OrderListDisplay): number =>
  Number(order.total ?? order.totalAmount ?? 0);
const getOrderStatus = (order: OrderListDisplay): OrderStatus =>
  normalizeOrderStatus(order.status);

type OrdersPageClientProps = {
  orders: Order[];
  error: string | null;
  currentPage: number;
  selectedOrder: Order | null;
  pagination: PaginationType;
  loginRequired?: boolean;
};

export function OrdersPageClient({
  orders,
  error,
  currentPage,
  selectedOrder: initialSelectedOrder,
  pagination,
  loginRequired = false,
}: OrdersPageClientProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [isPageChanging, startTransition] = useTransition();
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(
    initialSelectedOrder,
  );
  const [isDetailsOpen, setIsDetailsOpen] = useState(
    Boolean(initialSelectedOrder),
  );
  const [isLoginRequired, setIsLoginRequired] = useState(loginRequired);

  const totalPages = Math.max(1, pagination.totalPages);
  const hasOrders = orders.length > 0;
  const paginatedOrders = useMemo(() => orders, [orders]);

  const pageStart = hasOrders ? (currentPage - 1) * ORDERS_PER_PAGE + 1 : 0;
  const pageEnd = hasOrders ? pageStart + orders.length - 1 : 0;

  const lastUpdatedLabel = useMemo(() => {
    if (!orders.length) return null;

    return new Date(
      Math.max(...orders.map((order) => new Date(order.createdAt).getTime())),
    ).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }, [orders]);

  const handlePageChange = (page: number) => {
    const normalizedPage = Math.min(Math.max(page, 1), totalPages);
    const params = new URLSearchParams();

    if (normalizedPage > 1) {
      params.set('page', String(normalizedPage));
    }

    startTransition(() => {
      router.replace(params.toString() ? `${pathname}?${params}` : pathname, {
        scroll: false,
      });
    });
  };

  return (
    <Container className="max-w-6xl py-8">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">My Orders</h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Track your order history and inspect past order details.
          </p>
        </div>
        <Button
          asChild
          className="gap-2 bg-primary text-white hover:bg-primary/90"
        >
          <Link href="/">
            <UtensilsCrossed className="h-4 w-4" /> Order Again
          </Link>
        </Button>
      </div>

      {isPageChanging ? (
        <div
          className="overflow-hidden rounded-2xl border bg-card shadow-sm"
          role="status"
          aria-label="Loading orders"
          aria-busy="true"
        >
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-b bg-muted/40">
                  <TableHead>Order ID</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Total Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {Array.from({ length: 5 }).map((_, index) => (
                  <TableRow key={index}>
                    <TableCell>
                      <div className="flex flex-col gap-1.5">
                        <Skeleton className="h-3.5 w-24" />
                        <Skeleton className="h-3 w-28" />
                      </div>
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-3.5 w-24" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-4 w-14" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-5 w-16 rounded-full" />
                    </TableCell>
                    <TableCell className="text-right">
                      <Skeleton className="ml-auto h-7 w-20 rounded-lg" />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      ) : !hasOrders ? (
        <div className="flex flex-col items-center gap-4 rounded-2xl border bg-card py-24 text-center shadow-sm">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
            <ShoppingBag className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-semibold">No orders found</h3>
          <p className="max-w-sm text-sm text-muted-foreground">
            {error ??
              'Your order history will appear here after you place an order.'}
          </p>
          <Button
            asChild
            className="mt-2 bg-primary text-white hover:bg-primary/90"
          >
            <Link href="/">Browse Restaurants</Link>
          </Button>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
          <div className="flex items-center justify-between gap-3 border-b bg-muted/40 px-5 py-4">
            <div>
              <h2 className="text-sm font-semibold">Recent Orders</h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {pagination.totalItems} total order
                {pagination.totalItems !== 1 ? 's' : ''}
                {` · showing ${pageStart}-${pageEnd} of ${pagination.totalItems}`}
                {lastUpdatedLabel ? ` · updated ${lastUpdatedLabel}` : ''}
              </p>
            </div>
            {error && (
              <p className="max-w-sm text-right text-sm text-destructive">
                {error}
              </p>
            )}
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order ID</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Total Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedOrders.map((order) => {
                const displayOrder = order as OrderListDisplay;

                return (
                  <TableRow key={getOrderId(displayOrder)}>
                    <TableCell className="font-medium">
                      <div className="flex flex-col gap-1">
                        <span className="font-mono text-xs text-muted-foreground">
                          {(order as { orderNumber?: string }).orderNumber}
                        </span>
                        <span className="text-sm">{order.restaurantName}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      <div className="flex items-center gap-2">
                        <Clock3 className="h-4 w-4" />
                        {new Date(
                          getOrderDate(displayOrder),
                        ).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </div>
                    </TableCell>
                    <TableCell className="font-semibold text-foreground">
                      ${formatMoney(getOrderTotal(displayOrder))}
                    </TableCell>
                    <TableCell>
                      <Badge
                        className={`border-0 ${statusColors[getOrderStatus(displayOrder)]}`}
                      >
                        {statusLabels[getOrderStatus(displayOrder)]}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="gap-2 rounded-xl"
                        onClick={() => {
                          setSelectedOrder(order);
                          setIsDetailsOpen(true);
                        }}
                      >
                        <Eye className="h-4 w-4" /> View Details
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>

          {totalPages > 1 && (
            <div className="border-t bg-muted/20 px-5 py-4">
              <Pagination
                currentPage={pagination.currentPage}
                totalPages={totalPages}
                onPageChange={handlePageChange}
                disabled={isPageChanging}
              />
            </div>
          )}
        </div>
      )}

      <OrderDetailsModal
        open={isDetailsOpen}
        onOpenChange={setIsDetailsOpen}
        order={selectedOrder}
      />

      <AppModal
        open={isLoginRequired}
        onClose={() => setIsLoginRequired(false)}
        title="Login required"
        description="Please log in first to view your orders."
        footer={
          <>
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsLoginRequired(false)}
            >
              Cancel
            </Button>
            <Button asChild>
              <Link href="/auth/login">Login</Link>
            </Button>
          </>
        }
      />
    </Container>
  );
}
