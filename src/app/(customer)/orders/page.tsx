import { OrdersPageClient } from './orders-page-client';
import { getCurrentUser } from '@/services/auth';
import { getMyOrders } from '@/services/order';
import type { PaginationType } from '@/types';

type OrdersPageProps = {
  searchParams?: Promise<{
    page?: string;
    orderId?: string;
  }>;
};

const parsePositiveNumber = (value: string | undefined, fallback: number) => {
  const parsed = Number(value);

  if (Number.isNaN(parsed) || parsed <= 0) {
    return fallback;
  }

  return parsed;
};

const emptyPagination = (requestedPage: number): PaginationType => ({
  currentPage: requestedPage,
  totalPages: 1,
  totalItems: 0,
  next: null,
  prev: null,
});

export default async function OrdersPage({ searchParams }: OrdersPageProps) {
  const resolvedSearchParams = await searchParams;
  const requestedPage = parsePositiveNumber(resolvedSearchParams?.page, 1);
  const currentUser = await getCurrentUser().catch(() => null);

  if (!currentUser) {
    return (
      <OrdersPageClient
        orders={[]}
        error={null}
        currentPage={1}
        selectedOrder={null}
        pagination={emptyPagination(1)}
        loginRequired
      />
    );
  }

  const response = await getMyOrders({ page: requestedPage, pageSize: 10 });
  const orders = response.success ? response.data : [];
  const pagination: PaginationType = response.pagination ?? {
    currentPage: requestedPage,
    totalPages: Math.max(1, Math.ceil(orders.length / 10)),
    totalItems: orders.length,
    next: null,
    prev: null,
  };

  const currentPage = Math.min(requestedPage, pagination.totalPages);
  const selectedOrder =
    orders.find((order) => order.id === resolvedSearchParams?.orderId) ?? null;

  return (
    <OrdersPageClient
      orders={orders}
      error={response.success ? null : response.message}
      currentPage={currentPage}
      selectedOrder={selectedOrder}
      pagination={pagination}
    />
  );
}