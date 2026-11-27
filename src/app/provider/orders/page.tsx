import { OrderDataTable } from '@/components/provider/order/OrderDataTable';
import { normalizeProviderOrders } from '@/components/provider/order/lib/order-utils';
import { getProviderOrders } from '@/services/order';
import type { PaginationType } from '@/types';

const PROVIDER_ORDERS_PAGE_SIZE = 10;

type ProviderOrdersPageProps = {
  searchParams: Promise<Record<string, string | undefined>>;
};

const parsePositiveNumber = (value: string | undefined, fallback: number) => {
  const parsed = Number(value);

  if (!Number.isFinite(parsed) || parsed <= 0) {
    return fallback;
  }

  return Math.floor(parsed);
};

export default async function ProviderOrdersPage(
  props: ProviderOrdersPageProps,
) {
  const searchParams = await props.searchParams;
  const requestedPage = parsePositiveNumber(searchParams.page, 1);

  const response = await getProviderOrders({
    page: requestedPage,
    pageSize: PROVIDER_ORDERS_PAGE_SIZE,
  });
  const orders = normalizeProviderOrders(response.data);

  const pagination: PaginationType = response.pagination ?? {
    currentPage: requestedPage,
    totalPages: Math.max(
      1,
      Math.ceil(orders.length / PROVIDER_ORDERS_PAGE_SIZE),
    ),
    totalItems: orders.length,
    next: null,
    prev: null,
  };
  const currentPage = Math.min(
    requestedPage,
    Math.max(1, pagination.totalPages),
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Order Management</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Track incoming orders for your restaurant
        </p>
      </div>

      {response.success ? (
        <OrderDataTable
          orders={orders}
          pagination={{ ...pagination, currentPage }}
        />
      ) : (
        <div className="rounded-2xl border border-destructive/30 bg-destructive/5 px-5 py-4">
          <p className="text-sm font-medium text-destructive">
            {response.message || 'Failed to load provider orders'}
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            Refresh the page to try again.
          </p>
        </div>
      )}
    </div>
  );
}
