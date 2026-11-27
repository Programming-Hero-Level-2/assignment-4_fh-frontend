import { OrderDataTable } from '@/components/provider/order/OrderDataTable';
import {
  normalizeProviderOrders,
  type ProviderOrder,
} from '@/components/provider/order/lib/order-utils';
import {
  normalizeOrderStatusFilter,
  orderStatusFilterToApi,
  parsePositivePage,
} from '@/components/provider/order/lib/query-params';
import { getProviderOrders } from '@/services/order';
import type { PaginationType } from '@/types';

// Matches the provider meals page size so both lists paginate at the same pace.
const PROVIDER_ORDERS_PAGE_SIZE = 8;
// The endpoint has no text search, so a search pulls the whole (bounded) result
// set and matches it locally. The cap keeps that from turning into a huge load.
const MAX_SEARCH_ROWS = 200;

type ProviderOrdersPageProps = {
  searchParams: Promise<Record<string, string | undefined>>;
};

export default async function ProviderOrdersPage(
  props: ProviderOrdersPageProps,
) {
  const searchParams = await props.searchParams;
  const requestedPage = parsePositivePage(searchParams.page, 1);
  const statusFilter = normalizeOrderStatusFilter(searchParams.status);
  const status = orderStatusFilterToApi(statusFilter);
  const searchTerm = searchParams.search?.trim() ?? '';

  let currentPage = requestedPage;
  let response = await getProviderOrders({
    page: currentPage,
    pageSize: PROVIDER_ORDERS_PAGE_SIZE,
    status,
  });

  let orders: ProviderOrder[];
  let pagination: PaginationType;
  // Set when the status filter matches more rows than the search fetch allows,
  // so the table can say that older orders were not searched.
  let truncatedSearchAt: number | undefined;

  if (searchTerm) {
    // The endpoint ignores `search`/`name`, so fetch every row matching the
    // active status filter in one capped request and match text locally — that
    // is what makes search span all pages, not just the loaded one.
    const totalItems = Number(
      response.pagination?.totalItems ?? response.data.length,
    );
    const needsFullSet =
      Number.isFinite(totalItems) && totalItems > response.data.length;

    if (needsFullSet) {
      truncatedSearchAt =
        totalItems > MAX_SEARCH_ROWS ? MAX_SEARCH_ROWS : undefined;
      response = await getProviderOrders({
        page: 1,
        pageSize: Math.min(totalItems, MAX_SEARCH_ROWS),
        status,
      });
    }

    const term = searchTerm.toLowerCase();
    const matches = normalizeProviderOrders(response.data).filter(
      (order) =>
        order.orderNumber.toLowerCase().includes(term) ||
        order.id.toLowerCase().includes(term) ||
        order.customerName.toLowerCase().includes(term),
    );

    const totalPages = Math.max(
      1,
      Math.ceil(matches.length / PROVIDER_ORDERS_PAGE_SIZE),
    );
    currentPage = Math.min(requestedPage, totalPages);

    const pageStart = (currentPage - 1) * PROVIDER_ORDERS_PAGE_SIZE;
    orders = matches.slice(pageStart, pageStart + PROVIDER_ORDERS_PAGE_SIZE);
    pagination = {
      totalItems: matches.length,
      totalPages,
      currentPage,
      next: null,
      prev: null,
    };
  } else {
    orders = normalizeProviderOrders(response.data);

    const reportedTotalPages = Math.max(
      1,
      Number(response.pagination?.totalPages ?? 0),
    );

    // The endpoint does not clamp `page`: a page past the end returns an empty
    // list, so fall back to the last real page instead of an empty table.
    if (
      response.success &&
      orders.length === 0 &&
      requestedPage > reportedTotalPages
    ) {
      currentPage = reportedTotalPages;
      response = await getProviderOrders({
        page: currentPage,
        pageSize: PROVIDER_ORDERS_PAGE_SIZE,
        status,
      });
      orders = normalizeProviderOrders(response.data);
    }

    pagination = response.pagination ?? {
      currentPage,
      totalPages: Math.max(
        1,
        Math.ceil(orders.length / PROVIDER_ORDERS_PAGE_SIZE),
      ),
      totalItems: orders.length,
      next: null,
      prev: null,
    };
  }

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
          statusFilter={statusFilter}
          searchText={searchTerm}
          truncatedSearchAt={truncatedSearchAt}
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
