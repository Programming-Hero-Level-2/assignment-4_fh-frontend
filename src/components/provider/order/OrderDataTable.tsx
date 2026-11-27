'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  CalendarDays,
  CreditCard,
  Eye,
  Loader2,
  MapPin,
  Package,
  Phone,
  User,
  XCircle,
} from 'lucide-react';
import { toast } from 'sonner';

import { Pagination } from '@/components/customer/Pagination';
import { DataTable, type Column } from '@/components/shared/DataTable';
import {
  ProviderFilterBar,
  ResetFiltersButton,
} from '@/components/shared/ProviderFilterBar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { usePagination } from '@/hooks/use-pagination';
import { useProviderOrdersQueryParams } from '@/hooks/use-provider-orders-query-params';
import { updateProviderOrderStatus } from '@/services/order';
import type { PaginationType } from '@/types';

import { OrderCancelDialog } from './OrderCancelDialog';
import { OrderStatusConfirmDialog } from './OrderStatusConfirmDialog';
import { OrderTableSkeleton } from './OrderTableSkeleton';
import {
  ORDER_STATUS_FILTERS,
  ORDER_STATUS_FILTER_LABELS,
  type OrderStatusFilter,
} from './lib/query-params';
import {
  canCancelOrder,
  nextOrderStatus,
  nextStatusLabels,
  statusColors,
  statusLabels,
  STALE_ORDER_STATUS_CODES,
  toApiOrderStatus,
  type ProviderOrder,
} from './lib/order-utils';

const SEARCH_DEBOUNCE_MS = 300;

const formatMoney = (value: number) => `$${Number(value ?? 0).toFixed(2)}`;

const formatDate = (value: string) => {
  if (!value) return '—';

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';

  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

type OrderDataTableProps = {
  orders: ProviderOrder[];
  pagination: PaginationType;
  statusFilter: OrderStatusFilter;
  searchText: string;
  /** Row cap applied to the search fetch, set only when it cut results off. */
  truncatedSearchAt?: number;
};

export function OrderDataTable({
  orders,
  pagination,
  statusFilter,
  searchText,
  truncatedSearchAt,
}: OrderDataTableProps) {
  const router = useRouter();
  const { handlePageChange, isPageChanging } = usePagination(pagination, {
    scrollOnPageChange: false,
  });
  const {
    hasActiveFilters,
    isFiltering,
    handleStatusChange,
    handleSearchChange,
    handleResetFilters,
  } = useProviderOrdersQueryParams();
  const [search, setSearch] = useState(searchText);
  const [selectedOrder, setSelectedOrder] = useState<ProviderOrder | null>(null);
  const [cancelTarget, setCancelTarget] = useState<ProviderOrder | null>(null);
  const [statusTarget, setStatusTarget] = useState<ProviderOrder | null>(null);
  const [updatingKey, setUpdatingKey] = useState<string | null>(null);
  // State is async, so `isUpdating` alone cannot stop two clicks in the same
  // tick from firing two PATCHes; this ref is set synchronously.
  const submittingRef = useRef(false);

  const isUpdating = updatingKey !== null;
  const isLoading = isFiltering || isPageChanging;

  useEffect(() => {
    setSearch(searchText);
  }, [searchText]);

  // The status filter is applied by the API, the search term by the server
  // page. Both live in the URL, so debounce typing before rewriting it.
  useEffect(() => {
    if (search === searchText) return;

    const timeout = setTimeout(
      () => handleSearchChange(search),
      SEARCH_DEBOUNCE_MS,
    );

    return () => clearTimeout(timeout);
  }, [search, searchText, handleSearchChange]);

  const resetFilters = () => {
    setSearch('');
    handleResetFilters();
  };

  // Clear without waiting for the debounce, otherwise the input would empty but
  // the filtered rows would linger for another 300 ms.
  const clearSearch = () => {
    setSearch('');

    if (searchText) {
      handleSearchChange('');
    }
  };

  const handleAdvanceStatus = async (order: ProviderOrder) => {
    const next = nextOrderStatus[order.status];
    if (!next || submittingRef.current) return;

    const key = order.id || order.orderNumber;
    submittingRef.current = true;

    try {
      setUpdatingKey(key);
      const result = await updateProviderOrderStatus(
        order.id || order.orderNumber,
        toApiOrderStatus(next),
      );

      if (!result.success) {
        toast.error(result.message);

        if (STALE_ORDER_STATUS_CODES.includes(result.code)) {
          setStatusTarget(null);
          router.refresh();
        }

        return;
      }

      toast.success(`Order ${order.orderNumber} marked as ${statusLabels[next]}`);
      setSelectedOrder(null);
      setStatusTarget(null);
      router.refresh();
    } catch (error) {
      console.error(error);
      toast.error(
        error instanceof Error
          ? error.message
          : 'Failed to update order status',
      );
    } finally {
      submittingRef.current = false;
      setUpdatingKey(null);
    }
  };

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();

    if (!term) return orders;

    return orders.filter(
      (order) =>
        order.orderNumber.toLowerCase().includes(term) ||
        order.id.toLowerCase().includes(term) ||
        order.customerName.toLowerCase().includes(term),
    );
  }, [orders, search]);

  const columns: Column<ProviderOrder>[] = [
    {
      key: 'order',
      header: 'Order',
      cell: (order) => (
        <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-primary/10 text-primary text-[11px] font-black tracking-wide border border-primary/20 whitespace-nowrap">
          {order.orderNumber}
        </span>
      ),
    },
    {
      key: 'customer',
      header: 'Customer',
      cell: (order) => (
        <div className="flex flex-col gap-0.5">
          <span className="text-xs font-medium text-foreground">
            {order.customerName}
          </span>
          {order.phone && (
            <span className="text-[11px] text-muted-foreground">
              {order.phone}
            </span>
          )}
        </div>
      ),
    },
    {
      key: 'items',
      header: 'Items',
      cell: (order) => (
        <div className="flex flex-col gap-0.5">
          {order.items.slice(0, 2).map((item, index) => (
            <span key={`${item.name ?? ''}-${index}`} className="text-xs">
              {item.quantity}× {item.name ?? '—'}
            </span>
          ))}

          {order.items.length > 2 && (
            <span className="text-xs text-muted-foreground">
              +{order.items.length - 2} more
            </span>
          )}

          {order.items.length === 0 && (
            <span className="text-xs text-muted-foreground">—</span>
          )}
        </div>
      ),
    },
    {
      key: 'total',
      header: 'Total',
      cell: (order) => (
        <span className="font-bold text-foreground whitespace-nowrap">
          {formatMoney(order.total)}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      cell: (order) => (
        <Badge
          className={`text-[10px] border-0 font-medium whitespace-nowrap ${statusColors[order.status]}`}
        >
          {statusLabels[order.status]}
        </Badge>
      ),
    },
    {
      key: 'createdAt',
      header: 'Placed',
      cell: (order) => (
        <span className="text-muted-foreground text-xs whitespace-nowrap">
          {formatDate(order.createdAt)}
        </span>
      ),
    },
    {
      key: 'action',
      header: '',
      cell: (order) => {
        const next = nextOrderStatus[order.status];
        const rowKey = order.id || order.orderNumber;
        const rowIsUpdating = updatingKey === rowKey;
        const cancellable = canCancelOrder(order.status);

        return (
          <div className="flex items-center gap-1.5">
            {next && (
              <Button
                size="sm"
                className="h-7 px-3 rounded-lg text-xs whitespace-nowrap"
                disabled={isUpdating}
                onClick={() => setStatusTarget(order)}
              >
                {rowIsUpdating && (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                )}
                {nextStatusLabels[order.status]}
              </Button>
            )}
            {cancellable && (
              <Button
                variant="outline"
                size="sm"
                className="h-7 w-7 p-0 rounded-lg text-destructive hover:text-destructive"
                aria-label={`Cancel order ${order.orderNumber}`}
                title="Cancel order"
                disabled={isUpdating}
                onClick={() => setCancelTarget(order)}
              >
                <XCircle className="h-3.5 w-3.5" />
              </Button>
            )}
            <Button
              variant="outline"
              size="sm"
              className="h-7 px-3 rounded-lg gap-1.5 text-xs"
              onClick={() => setSelectedOrder(order)}
            >
              <Eye className="h-3.5 w-3.5" />
              View
            </Button>
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-1">
        {ORDER_STATUS_FILTERS.map((value) => {
          const isActive = statusFilter === value;

          return (
            <button
              key={value}
              type="button"
              onClick={() => handleStatusChange(value)}
              disabled={isFiltering}
              aria-pressed={isActive}
              className={`shrink-0 px-4 py-2 rounded-xl text-sm font-medium transition-colors disabled:opacity-60 disabled:cursor-not-allowed ${
                isActive
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'bg-card border text-muted-foreground hover:text-foreground hover:border-primary/30'
              }`}
            >
              {ORDER_STATUS_FILTER_LABELS[value]}
            </button>
          );
        })}
      </div>

      <ProviderFilterBar
        searchText={search}
        onSearchChange={setSearch}
        onSearchClear={clearSearch}
        searchPlaceholder="Search order or customer..."
        disableSearchClear={isFiltering}
      >
        {(hasActiveFilters || search.trim().length > 0) && (
          <ResetFiltersButton
            onClick={resetFilters}
            disabled={isFiltering}
          />
        )}
      </ProviderFilterBar>

      <div aria-busy={isLoading}>
        {isLoading ? (
          <OrderTableSkeleton
            rows={Math.min(Math.max(filtered.length, 3), 8)}
          />
        ) : (
          <DataTable
            data={filtered}
            columns={columns}
            rowKey={(order) => order.id || order.orderNumber}
            emptyMessage={
              orders.length === 0 && pagination.totalItems > 0
                ? 'No orders on this page'
                : statusFilter !== 'ALL' || searchText
                  ? 'No orders match the current filter'
                  : 'No orders have been placed yet'
            }
          />
        )}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs text-muted-foreground">
            {pagination.totalItems} {searchText ? 'matching ' : ''}order
            {pagination.totalItems === 1 ? '' : 's'}
            {pagination.totalPages > 1
              ? ` · page ${pagination.currentPage} of ${pagination.totalPages}`
              : ''}
          </p>
          {truncatedSearchAt ? (
            <p className="text-[11px] text-muted-foreground/80">
              Search covers the most recent {truncatedSearchAt} orders only.
            </p>
          ) : null}
        </div>

        <Pagination
          currentPage={pagination.currentPage}
          totalPages={Math.max(1, pagination.totalPages)}
          onPageChange={handlePageChange}
          disabled={isPageChanging || isFiltering}
        />
      </div>

      <OrderDetailModal
        order={selectedOrder}
        open={!!selectedOrder}
        onClose={() => setSelectedOrder(null)}
        onAdvance={(order) => {
          setSelectedOrder(null);
          setStatusTarget(order);
        }}
        onCancel={(order) => {
          setSelectedOrder(null);
          setCancelTarget(order);
        }}
        isUpdating={isUpdating}
      />

      <OrderStatusConfirmDialog
        order={statusTarget}
        open={!!statusTarget}
        onClose={() => setStatusTarget(null)}
        onConfirm={() => {
          if (statusTarget) {
            void handleAdvanceStatus(statusTarget);
          }
        }}
        isUpdating={isUpdating}
      />

      <OrderCancelDialog
        order={cancelTarget}
        open={!!cancelTarget}
        onClose={() => setCancelTarget(null)}
        onCancelled={() => {
          setCancelTarget(null);
          setSelectedOrder(null);
          router.refresh();
        }}
      />
    </div>
  );
}

// ── Order Detail Modal ────────────────────────────────────────────────────────

export function OrderDetailModal({
  order,
  open,
  onClose,
  onAdvance,
  onCancel,
  isUpdating,
}: {
  order: ProviderOrder | null;
  open: boolean;
  onClose: () => void;
  onAdvance: (order: ProviderOrder) => void;
  onCancel: (order: ProviderOrder) => void;
  isUpdating: boolean;
}) {
  if (!order) return null;

  const next = nextOrderStatus[order.status];
  const cancellable = canCancelOrder(order.status);

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between pr-6">
            <span className="font-mono text-sm">Order {order.orderNumber}</span>
            <Badge
              className={`text-[10px] border-0 font-semibold ${statusColors[order.status]}`}
            >
              {statusLabels[order.status]}
            </Badge>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-5 mt-1">
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="flex items-start gap-2">
              <User className="h-4 w-4 mt-0.5 text-muted-foreground shrink-0" />
              <div>
                <p className="text-[11px] text-muted-foreground">Customer</p>
                <p className="font-medium text-xs">{order.customerName}</p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <CalendarDays className="h-4 w-4 mt-0.5 text-muted-foreground shrink-0" />
              <div>
                <p className="text-[11px] text-muted-foreground">Placed at</p>
                <p className="font-medium text-xs">
                  {formatDate(order.createdAt)}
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
            {order.phone && (
              <div className="flex items-start gap-2">
                <Phone className="h-4 w-4 mt-0.5 text-muted-foreground shrink-0" />
                <div>
                  <p className="text-[11px] text-muted-foreground">Phone</p>
                  <p className="font-medium text-xs">{order.phone}</p>
                </div>
              </div>
            )}
            <div className="flex items-start gap-2">
              <CreditCard className="h-4 w-4 mt-0.5 text-muted-foreground shrink-0" />
              <div>
                <p className="text-[11px] text-muted-foreground">Payment</p>
                <p className="font-medium text-xs uppercase">
                  {order.paymentMethod}
                  {order.paymentStatus ? ` · ${order.paymentStatus}` : ''}
                </p>
              </div>
            </div>
          </div>

          {order.note && (
            <>
              <Separator />
              <div className="rounded-xl bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 px-4 py-3">
                <p className="text-[11px] font-semibold text-yellow-700 dark:text-yellow-400 mb-0.5">
                  Customer note
                </p>
                <p className="text-xs text-yellow-800 dark:text-yellow-300 leading-relaxed">
                  {order.note}
                </p>
              </div>
            </>
          )}

          <Separator />

          <div>
            <div className="flex items-center gap-2 mb-3">
              <Package className="h-4 w-4 text-muted-foreground" />
              <p className="text-sm font-semibold">
                Order Items ({order.items.length})
              </p>
            </div>
            <div className="space-y-2">
              {order.items.map((item, index) => (
                <div
                  key={`${item.name ?? ''}-${index}`}
                  className="flex items-center gap-2 text-sm"
                >
                  <span className="shrink-0 w-6 h-6 rounded-full bg-muted flex items-center justify-center text-[11px] font-bold text-muted-foreground">
                    {item.quantity}
                  </span>
                  <span className="truncate text-xs font-medium">
                    {item.name ?? '—'}
                  </span>
                </div>
              ))}

              {order.items.length === 0 && (
                <p className="text-xs text-muted-foreground">
                  No items were returned for this order.
                </p>
              )}
            </div>
          </div>

          <Separator />

          <div className="flex justify-between font-bold text-base">
            <span>Total</span>
            <span>{formatMoney(order.total)}</span>
          </div>

          {(next || cancellable) && (
            <div className="space-y-2">
              {next && (
                <Button
                  className="w-full h-9 rounded-xl"
                  disabled={isUpdating}
                  onClick={() => onAdvance(order)}
                >
                  {isUpdating && (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  )}
                  {nextStatusLabels[order.status]}
                </Button>
              )}

              {cancellable && (
                <Button
                  variant="outline"
                  className="w-full h-9 rounded-xl gap-1.5 border-destructive/40 text-destructive hover:text-destructive"
                  disabled={isUpdating}
                  onClick={() => onCancel(order)}
                >
                  <XCircle className="h-4 w-4" />
                  Cancel Order
                </Button>
              )}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
