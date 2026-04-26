'use client';

import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  FormWrapper,
  TextInputField,
  TextareaField,
} from '@/components/shared/form';
import { LoadingButton } from '@/components/shared/LoadingButton';
import { DeleteModal } from '@/components/shared/DeleteModal';
import { Search, Plus, ChefHat, Filter, X, RotateCcw } from 'lucide-react';
import { CategoryCard } from '@/components/shared/CategoryCard';
import { Pagination } from '@/components/customer/Pagination';
import { cn } from '@/lib/utils';
import { useAdminCuisineQueryParams } from '@/hooks/use-admin-cuisine-query-params';
import {
  createCuisine,
  deleteCuisine,
  getCuisines,
  updateCuisine,
  updateCuisineStatus,
} from '@/services/cuisine';
import { toast } from 'sonner';
import type { Category, PaginationType } from '@/types';
import type { Cuisine as ApiCuisine, CuisineStatus } from '@/types/cuisine';

// ─── Extended type with isActive ─────────────────────────────────────────────

type Cuisine = Category & {
  isActive: boolean;
  description?: string;
};

type CuisineForm = {
  name: string;
  description: string;
};

const emptyCuisineForm: CuisineForm = {
  name: '',
  description: '',
};

function CuisineCardSkeleton() {
  return (
    <div className="rounded-2xl border bg-card p-5 shadow-sm">
      <div className="flex items-start gap-3">
        <Skeleton className="h-11 w-11 rounded-xl" />
        <div className="min-w-0 flex-1 space-y-2 pr-14">
          <Skeleton className="h-4 w-2/3" />
          <div className="flex flex-wrap gap-1.5">
            <Skeleton className="h-5 w-24 rounded-full" />
            <Skeleton className="h-5 w-16 rounded-full" />
          </div>
        </div>
      </div>

      <div className="mt-4 space-y-2">
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-5/6" />
      </div>

      <div className="mt-5 flex items-center justify-between border-t pt-4">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-5 w-10 rounded-full" />
      </div>
    </div>
  );
}

function CuisinePageSkeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <Skeleton className="h-7 w-56" />
          <Skeleton className="h-4 w-40" />
        </div>
        <Skeleton className="h-10 w-36 rounded-xl" />
      </div>

      <div className="flex flex-wrap gap-3">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={`summary-skeleton-${index}`}
            className="flex items-center gap-2 rounded-full border border-border/70 bg-card/80 px-3 py-2 shadow-sm"
          >
            <Skeleton className="h-4 w-4 rounded-full" />
            <Skeleton className="h-4 w-10" />
            <Skeleton className="h-3 w-16" />
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Skeleton className="h-9 w-full max-w-xs rounded-lg" />
        <Skeleton className="h-9 w-full sm:w-45 rounded-lg sm:ml-auto" />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <CuisineCardSkeleton key={`cuisine-card-skeleton-${index}`} />
        ))}
      </div>
    </div>
  );
}

const FALLBACK_CUISINE_EMOJI = '🍽️';

const mapApiCuisineToUiCuisine = (
  cuisine: ApiCuisine & { itemCount?: number },
): Cuisine => ({
  id: cuisine.id,
  name: cuisine.name,
  icon: FALLBACK_CUISINE_EMOJI,
  image: cuisine.imageUrl,
  slug: cuisine.slug,
  itemCount: cuisine.itemCount ?? 0,
  isActive: cuisine.status === 'ACTIVE',
  description: cuisine.description ?? '',
});

// ─── Cuisine Form Modal ───────────────────────────────────────────────────────

function CuisineFormModal({
  open,
  onClose,
  onSubmit,
  defaultValues,
  mode,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: CuisineForm) => Promise<void>;
  defaultValues?: Partial<CuisineForm>;
  mode: 'create' | 'edit';
}) {
  const form = useForm<CuisineForm>({
    defaultValues: { ...emptyCuisineForm, ...defaultValues },
  });
  const {
    control,
    formState: { isSubmitting },
  } = form;

  useEffect(() => {
    if (!open) {
      return;
    }

    form.reset({
      name: defaultValues?.name ?? '',
      description: defaultValues?.description ?? '',
    });
  }, [defaultValues, form, open]);

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) {
          onClose();
        }
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {mode === 'create' ? 'Add Cuisine' : 'Edit Cuisine'}
          </DialogTitle>
        </DialogHeader>
        <FormWrapper
          form={form}
          onSubmit={onSubmit}
          id="cuisine-form"
          className="space-y-4 py-2"
        >
          <TextInputField
            control={control}
            name="name"
            label="Cuisine Name"
            placeholder="e.g. Italian"
            inputClassName="h-10 rounded-xl"
            rules={{ required: 'Required' }}
          />
          <TextareaField
            control={control}
            name="description"
            label="Description"
            placeholder="What dishes does this cuisine include?"
            rows={3}
            textareaClassName="rounded-xl resize-none"
          />
        </FormWrapper>
        <DialogFooter>
          <Button variant="outline" className="rounded-xl" onClick={onClose}>
            Cancel
          </Button>
          <LoadingButton
            type="submit"
            form="cuisine-form"
            loading={isSubmitting}
            loadingText={mode === 'create' ? 'Adding…' : 'Saving…'}
            className="bg-primary hover:bg-primary/90 text-white rounded-xl"
          >
            {mode === 'create' ? 'Add Cuisine' : 'Save Changes'}
          </LoadingButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Toggle Confirm ─────────────────────────────────────────────────────────

function ToggleDialog({
  open,
  cuisine,
  onClose,
  onConfirm,
}: {
  open: boolean;
  cuisine: Cuisine | null;
  onClose: () => void;
  onConfirm: () => Promise<void>;
}) {
  const [loading, setLoading] = useState(false);
  async function handleConfirm() {
    setLoading(true);
    try {
      await onConfirm();
    } finally {
      setLoading(false);
    }
  }
  const willBeActive = !cuisine?.isActive;
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>
            {willBeActive ? 'Activate Cuisine' : 'Deactivate Cuisine'}
          </DialogTitle>
        </DialogHeader>
        <p className="text-sm text-muted-foreground">
          {willBeActive ? (
            <>
              Are you sure you want to{' '}
              <span className="font-semibold text-emerald-600">activate</span>{' '}
              <span className="font-semibold text-foreground">
                {cuisine?.name}
              </span>
              ? It will become visible to all users.
            </>
          ) : (
            <>
              Are you sure you want to{' '}
              <span className="font-semibold text-rose-500">deactivate</span>{' '}
              <span className="font-semibold text-foreground">
                {cuisine?.name}
              </span>
              ? It will be hidden from all users.
            </>
          )}
        </p>
        <DialogFooter>
          <Button variant="outline" className="rounded-xl" onClick={onClose}>
            Cancel
          </Button>
          <LoadingButton
            loading={loading}
            loadingText="Updating…"
            onClick={handleConfirm}
            className={cn(
              'rounded-xl text-white',
              willBeActive
                ? 'bg-emerald-600 hover:bg-emerald-700'
                : 'bg-rose-500 hover:bg-rose-600',
            )}
          >
            {willBeActive ? 'Activate' : 'Deactivate'}
          </LoadingButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function AdminCuisinesPage() {
  const [items, setItems] = useState<Cuisine[]>([]);
  const [pagination, setPagination] = useState<PaginationType>({
    totalItems: 0,
    totalPages: 1,
    currentPage: 1,
    next: null,
    prev: null,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [refreshNonce, setRefreshNonce] = useState(0);
  const [createOpen, setCreateOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Cuisine | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Cuisine | null>(null);
  const [toggleTarget, setToggleTarget] = useState<Cuisine | null>(null);

  const {
    search,
    handleSearchChange,
    statusFilter,
    currentPage,
    handleStatusChange,
    handlePageChange,
    resetFilters,
  } = useAdminCuisineQueryParams();

  const hasActiveFilters = search.trim().length > 0 || statusFilter !== 'ALL';

  useEffect(() => {
    let isMounted = true;

    const loadCuisines = async () => {
      setIsLoading(true);

      try {
        const response = await getCuisines({
          page: currentPage,
          pageSize: 9,
          name: search.trim(),
          status: statusFilter === 'ALL' ? undefined : statusFilter,
        });

        if (!isMounted) return;

        setItems(
          response.cuisines.map((cuisine) => mapApiCuisineToUiCuisine(cuisine)),
        );
        setPagination(response.pagination);
      } catch (error) {
        if (!isMounted) return;
        toast.error(
          error instanceof Error ? error.message : 'Failed to fetch cuisines',
        );
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    loadCuisines();

    return () => {
      isMounted = false;
    };
  }, [currentPage, search, statusFilter, refreshNonce]);

  const summary = useMemo(
    () => ({
      total: pagination.totalItems,
      active: items.filter((c) => c.isActive).length,
      inactive: items.filter((c) => !c.isActive).length,
      totalRestaurants: items.reduce((acc, c) => acc + (c.itemCount ?? 0), 0),
    }),
    [items, pagination.totalItems],
  );

  async function handleCreate(data: CuisineForm) {
    try {
      const createdCuisine = (await createCuisine({
        name: data.name,
        description: data.description,
        // imageUrl: FALLBACK_CUISINE_EMOJI,
      })) as ApiCuisine & { itemCount?: number };

      toast.success(`"${createdCuisine.name}" cuisine added`);
      setCreateOpen(false);
      setRefreshNonce((value) => value + 1);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Failed to create cuisine',
      );
      throw error;
    }
  }

  async function handleEdit(data: CuisineForm) {
    if (!editTarget) return;

    try {
      await updateCuisine(editTarget.id, {
        name: data.name,
        description: data.description,
        // imageUrl: FALLBACK_CUISINE_EMOJI,
      });

      toast.success(`"${data.name}" updated`);
      setEditTarget(null);
      setRefreshNonce((value) => value + 1);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Failed to update cuisine',
      );
      throw error;
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;

    try {
      await deleteCuisine(deleteTarget.id);
      toast.success(`"${deleteTarget.name}" deleted`);
      setDeleteTarget(null);
      setRefreshNonce((value) => value + 1);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Failed to delete cuisine',
      );
    }
  }

  async function confirmToggle() {
    if (!toggleTarget) return;

    const nextStatus: CuisineStatus = toggleTarget.isActive
      ? 'INACTIVE'
      : 'ACTIVE';

    try {
      await updateCuisineStatus(toggleTarget.id, nextStatus);

      toast.success(
        `${toggleTarget.name} set to ${nextStatus === 'ACTIVE' ? 'Active' : 'Inactive'}`,
      );
      setToggleTarget(null);
      setRefreshNonce((value) => value + 1);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : 'Failed to update cuisine status',
      );
    }
  }

  return (
    <div className="space-y-8">
      {isLoading && <CuisinePageSkeleton />}

      {!isLoading && (
        <>
          {/* Header */}
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
                Admin / Cuisines
              </p>
              <h1 className="text-2xl font-bold">Cuisine Management</h1>
              <p className="text-sm text-muted-foreground">
                {items.length} cuisines configured
              </p>
            </div>
            <Button
              onClick={() => setCreateOpen(true)}
              className="gap-2 rounded-full bg-primary px-4 text-white hover:bg-primary/90"
            >
              <Plus className="h-4 w-4" /> Add Cuisine
            </Button>
          </div>

          {/* Summary chips */}
          <div className="flex flex-wrap gap-2.5">
            {[
              {
                label: 'Total Cuisines',
                value: summary.total,
                color: 'text-muted-foreground',
              },
              {
                label: 'Restaurants',
                value: summary.totalRestaurants,
                color: 'text-primary',
              },
              {
                label: 'Active',
                value: summary.active,
                color: 'text-emerald-600 dark:text-emerald-400',
              },
              {
                label: 'Inactive',
                value: summary.inactive,
                color: 'text-rose-500',
              },
            ].map((s) => (
              <div
                key={s.label}
                className="flex items-center gap-2 rounded-full border border-border/70 bg-card/80 px-3 py-2 shadow-sm"
              >
                <ChefHat className={`h-4 w-4 ${s.color}`} />
                <span className={`text-sm font-semibold ${s.color}`}>
                  {s.value}
                </span>
                <span className="text-xs text-muted-foreground">{s.label}</span>
              </div>
            ))}
          </div>

          {/* Filters */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-xs">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search cuisines..."
                value={search}
                onChange={(e) => handleSearchChange(e.target.value)}
                className="h-9 rounded-md border-border/70 pl-9 pr-9"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => handleSearchChange('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
                  aria-label="Clear search"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="sm:ml-auto sm:w-45">
              <Select
                value={statusFilter}
                onValueChange={(value) =>
                  handleStatusChange(value as 'ALL' | CuisineStatus)
                }
              >
                <SelectTrigger className="h-9 w-full cursor-pointer rounded-md border-border/70">
                  <div className="flex items-center gap-2">
                    <Filter className="h-4 w-4 text-muted-foreground" />
                    <SelectValue placeholder="Filter status" />
                  </div>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All</SelectItem>
                  <SelectItem value="ACTIVE">Active</SelectItem>
                  <SelectItem value="INACTIVE">Inactive</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {hasActiveFilters && (
              <Button
                type="button"
                variant="outline"
                className="h-9 rounded-md border-border/70 bg-background/80 px-3 sm:ml-2"
                onClick={resetFilters}
                aria-label="Reset filters"
                title="Reset filters"
              >
                <RotateCcw className="mr-1.5 h-4 w-4" />
                Reset
              </Button>
            )}
          </div>

          {/* Card grid */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((cuisine) => (
              <CategoryCard
                key={cuisine.id}
                emoji={FALLBACK_CUISINE_EMOJI}
                name={cuisine.name}
                description={cuisine.description}
                countBadge={`${cuisine.itemCount ?? 0} restaurants`}
                isActive={cuisine.isActive}
                onEdit={() => setEditTarget(cuisine)}
                onDelete={() => setDeleteTarget(cuisine)}
                onToggle={() => setToggleTarget(cuisine)}
              />
            ))}
          </div>

          {items.length === 0 && (
            <p className="text-center text-sm text-muted-foreground py-12">
              No cuisines found.
            </p>
          )}
        </>
      )}

      {!isLoading && pagination.totalPages > 1 && (
        <Pagination
          currentPage={pagination.currentPage}
          totalPages={pagination.totalPages}
          onPageChange={handlePageChange}
          className="mt-8"
        />
      )}

      {/* Modals */}
      <CuisineFormModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onSubmit={handleCreate}
        mode="create"
      />
      {editTarget && (
        <CuisineFormModal
          open={!!editTarget}
          onClose={() => setEditTarget(null)}
          onSubmit={handleEdit}
          defaultValues={{
            name: editTarget.name,
            description: editTarget.description ?? '',
          }}
          mode="edit"
        />
      )}
      <DeleteModal
        open={!!deleteTarget}
        itemName={deleteTarget?.name}
        itemType="Cuisine"
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
      <ToggleDialog
        open={!!toggleTarget}
        cuisine={toggleTarget}
        onClose={() => setToggleTarget(null)}
        onConfirm={confirmToggle}
      />
    </div>
  );
}
