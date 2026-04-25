'use client';

import { useState } from 'react';
import { Container } from '@/components/shared/Container';
import { OrderTimeline } from '@/components/customer/OrderTimeline';
import { Pagination } from '@/components/customer/Pagination';
import { mockOrders } from '@/data/mock-data';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Clock, UtensilsCrossed, MapPin } from 'lucide-react';
import Link from 'next/link';
import type { OrderStatus } from '@/types';
import { buildRestaurantDetailsPath } from '@/utils/url';

const PAGE_SIZE = 3;

// e.g. "ORD-003" → "#003"
const orderNo = (id: string) => '#' + (id.split('-')[1] ?? id);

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

export default function OrdersPage() {
  const [currentPage, setCurrentPage] = useState(1);

  const totalPages = Math.ceil(mockOrders.length / PAGE_SIZE);
  const paginated = mockOrders.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  return (
    <Container className="py-8 max-w-3xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-foreground">My Orders</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Track your current and past orders
          </p>
        </div>
        <Button
          asChild
          className="bg-primary hover:bg-primary/90 text-white gap-2"
        >
          <Link href="/">
            <UtensilsCrossed className="h-4 w-4" /> Order Again
          </Link>
        </Button>
      </div>

      {mockOrders.length === 0 ? (
        <div className="flex flex-col items-center py-24 text-center gap-4">
          <div className="text-5xl">📦</div>
          <h3 className="text-lg font-semibold">No orders yet</h3>
          <p className="text-muted-foreground text-sm">
            Your order history will appear here
          </p>
          <Button
            asChild
            className="bg-primary hover:bg-primary/90 text-white mt-2"
          >
            <Link href="/">Browse Restaurants</Link>
          </Button>
        </div>
      ) : (
        <>
          <div className="space-y-4">
            {paginated.map((order) => (
              <div
                key={order.id}
                className="rounded-2xl border bg-card shadow-sm overflow-hidden"
              >
                {/* Order Header */}
                <div className="px-5 py-4 border-b bg-muted/30 flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      {/* Special order number badge */}
                      <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-primary/10 text-primary text-[11px] font-black tracking-wide border border-primary/20">
                        {orderNo(order.id)}
                      </span>
                      <span className="text-sm font-bold text-foreground">
                        {order.restaurantName}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {order.id}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      {new Date(order.createdAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </div>
                  </div>
                  <Badge
                    className={`text-xs font-medium border-0 ${statusColors[order.status]}`}
                  >
                    {statusLabels[order.status]}
                  </Badge>
                </div>

                {/* Items */}
                <div className="px-5 py-3 space-y-1.5">
                  {order.items.map(({ menuItem, quantity }, idx) => (
                    <div
                      key={idx}
                      className="flex justify-between text-sm text-muted-foreground"
                    >
                      <span>
                        {quantity}x {menuItem.name}
                      </span>
                      <span>${(menuItem.price * quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>

                <Separator className="mx-5" />

                {/* Totals + Address */}
                <div className="px-5 py-3 flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">
                    {order.items.length} item
                    {order.items.length !== 1 ? 's' : ''} · COD
                  </span>
                  <span className="font-bold text-foreground">
                    Total: ${order.total.toFixed(2)}
                  </span>
                </div>
                <div className="px-5 pb-3 flex items-start gap-1.5 text-xs text-muted-foreground">
                  <MapPin className="h-3.5 w-3.5 mt-0.5 shrink-0 text-primary" />
                  <span>{order.address}</span>
                </div>

                {/* Timeline — active orders only */}
                {order.status !== 'cancelled' &&
                  order.status !== 'delivered' && (
                    <div className="px-5 pb-5 pt-2">
                      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">
                        Order Progress
                      </p>
                      <OrderTimeline status={order.status} />
                    </div>
                  )}

                {/* Actions */}
                <div className="px-5 pb-5 flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="rounded-lg text-xs"
                    asChild
                  >
                    <Link
                      href={buildRestaurantDetailsPath({
                        id: order.restaurantId,
                        name: order.restaurantName,
                      })}
                    >
                      Reorder
                    </Link>
                  </Button>
                  {order.status === 'placed' && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="rounded-lg text-xs text-destructive border-destructive/30 hover:bg-destructive/10"
                    >
                      Cancel Order
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {totalPages > 1 && (
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={(page) => {
                setCurrentPage(page);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="mt-8"
            />
          )}
        </>
      )}
    </Container>
  );
}
