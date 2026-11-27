'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  useTransition,
} from 'react';
import { useRouter } from 'next/navigation';
import { usePathname, useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import { Pagination } from '@/components/customer/Pagination';
import { usePagination } from '@/hooks/use-pagination';
import {
  ProviderMeal,
  createMeal,
  updateMeal,
  updateMealAvailability,
} from '@/services/meal';
import type { PaginationType } from '@/types';
import { ProviderMealsHeader } from './provider-meals-header';
import { ProviderMealsSummary } from './provider-meals-summary';
import { ProviderMealsFilters } from './provider-meals-filters';
import { ProviderMealsGrid } from './provider-meals-grid';
import { ProviderMealFormModal } from './provider-meal-form-modal';
import { ProviderMealDeleteDialog } from './provider-meal-delete-dialog';
import { ProviderMealAvailabilityDialog } from './provider-meal-availability-dialog';
import {
  buildCreateMealPayload,
  buildUpdateMealPayload,
  getMealStats,
  mapMealToFormValues,
} from '../lib/meal-utils';
import type {
  AvailabilityChange,
  MealCategoryOption,
  MealFormValues,
} from '../lib/types';
import { useProviderMealsQueryParams } from '@/hooks/use-provider-meals-query-params';

type ProviderMealsClientViewProps = {
  meals: ProviderMeal[];
  pagination: PaginationType;
  categoryOptions: MealCategoryOption[];
  providerId: string | null;
  searchText: string;
};

export function ProviderMealsClientView({
  meals,
  pagination,
  categoryOptions,
  providerId,
  searchText: initialSearchText,
}: ProviderMealsClientViewProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [searchText, setSearchText] = useState(initialSearchText);
  const [createOpen, setCreateOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<ProviderMeal | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ProviderMeal | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [availabilityChange, setAvailabilityChange] =
    useState<AvailabilityChange | null>(null);
  const [availabilityOpen, setAvailabilityOpen] = useState(false);
  const [isUpdatingAvailability, setIsUpdatingAvailability] = useState(false);
  const [isSearching, startSearchTransition] = useTransition();

  const { handlePageChange, isPageChanging } = usePagination(pagination, {
    scrollOnPageChange: false,
  });

  const {
    isUpdating,
    statusFilter,
    vegetarianFilter,
    bestSellerFilter,
    handleStatusChange,
    handleVegetarianChange,
    handleBestSellerChange,
  } = useProviderMealsQueryParams();

  useEffect(() => {
    setSearchText(initialSearchText);
  }, [initialSearchText]);

  const syncQueryParams = useCallback(
    (updates: Record<string, string | null>) => {
      const params = new URLSearchParams(searchParams.toString());

      Object.entries(updates).forEach(([key, value]) => {
        if (!value) {
          params.delete(key);
          return;
        }

        params.set(key, value);
      });

      const queryString = params.toString();
      startSearchTransition(() => {
        router.replace(queryString ? `${pathname}?${queryString}` : pathname, {
          scroll: false,
        });
      });
    },
    [pathname, router, searchParams, startSearchTransition],
  );

  const handleSearchChange = useCallback(
    (value: string) => {
      setSearchText(value);

      syncQueryParams({
        search: value.trim() ? value : null,
        page: null,
      });
    },
    [syncQueryParams],
  );

  const handleResetFilters = useCallback(() => {
    setSearchText('');
    syncQueryParams({
      search: null,
      status: null,
      isVeg: null,
      bestSeller: null,
      page: null,
    });
  }, [syncQueryParams]);

  const hasActiveFilters =
    searchText.trim().length > 0 ||
    statusFilter !== 'ALL' ||
    vegetarianFilter !== 'ALL' ||
    bestSellerFilter !== 'ALL';

  const isLoadingMeals = isUpdating || isSearching || isPageChanging;

  const categoryIdByName = useMemo(
    () =>
      new Map(categoryOptions.map((category) => [category.name, category.id])),
    [categoryOptions],
  );

  const mealStats = useMemo(() => getMealStats(meals), [meals]);

  const editDefaultValues = useMemo(
    () => (editTarget ? mapMealToFormValues(editTarget) : undefined),
    [editTarget],
  );

  function openCreate() {
    setCreateOpen(true);
  }

  function closeCreate() {
    setCreateOpen(false);
  }

  function openEdit(meal: ProviderMeal) {
    setEditTarget(meal);
  }

  function closeEdit() {
    setEditTarget(null);
  }

  function openDelete(meal: ProviderMeal) {
    setDeleteTarget(meal);
    setDeleteOpen(true);
  }

  const closeDelete = useCallback(() => {
    setDeleteOpen(false);
    setTimeout(() => setDeleteTarget(null), 200);
  }, []);

  function openAvailability(meal: ProviderMeal, nextValue: boolean) {
    setAvailabilityChange({ meal, nextValue });
    setAvailabilityOpen(true);
  }

  const closeAvailability = useCallback(() => {
    if (isUpdatingAvailability) {
      return;
    }

    setAvailabilityOpen(false);
    setTimeout(() => setAvailabilityChange(null), 200);
  }, [isUpdatingAvailability]);

  const handleCreate = useCallback(
    async (values: MealFormValues) => {
      if (!providerId) {
        toast.error(
          'Provider profile is missing. Please refresh and try again.',
        );
        throw new Error('Provider ID not found');
      }

      try {
        await createMeal(
          buildCreateMealPayload(values, providerId, categoryIdByName),
        );

        toast.success('Meal created successfully');
        closeCreate();
        router.refresh();
      } catch (error) {
        console.error(error);
        toast.error(
          error instanceof Error ? error.message : 'Failed to create meal',
        );
        throw error;
      }
    },
    [categoryIdByName, providerId, router],
  );

  const handleEdit = useCallback(
    async (values: MealFormValues) => {
      if (!editTarget) {
        return;
      }

      if (!providerId) {
        toast.error(
          'Provider profile is missing. Please refresh and try again.',
        );
        throw new Error('Provider ID not found');
      }

      try {
        await updateMeal(
          editTarget.id,
          buildUpdateMealPayload(values, providerId, categoryIdByName),
        );

        toast.success('Meal updated successfully');
        closeEdit();
        router.refresh();
      } catch (error) {
        console.error(error);
        toast.error(
          error instanceof Error ? error.message : 'Failed to update meal',
        );
        throw error;
      }
    },
    [categoryIdByName, editTarget, providerId, router],
  );

  const handleDeleted = useCallback(() => {
    closeDelete();
    router.refresh();
  }, [closeDelete, router]);

  const handleAvailabilityConfirm = useCallback(async () => {
    if (!availabilityChange) {
      return;
    }

    try {
      setIsUpdatingAvailability(true);
      const nextStatus = availabilityChange.nextValue
        ? 'AVAILABLE'
        : 'UNAVAILABLE';

      await updateMealAvailability(availabilityChange.meal.id, nextStatus);

      toast.success(
        `Meal marked as ${availabilityChange.nextValue ? 'available' : 'unavailable'}`,
      );
      closeAvailability();
      router.refresh();
    } catch (error) {
      console.error(error);
      toast.error(
        error instanceof Error
          ? error.message
          : 'Failed to update meal availability',
      );
    } finally {
      setIsUpdatingAvailability(false);
    }
  }, [availabilityChange, closeAvailability, router]);

  return (
    <div className="space-y-6">
      <ProviderMealsHeader
        totalItems={pagination.totalItems}
        onAddMeal={openCreate}
      />

      <ProviderMealsSummary stats={mealStats} />

      <ProviderMealsFilters
        searchText={searchText}
        statusFilter={statusFilter}
        vegetarianFilter={vegetarianFilter}
        bestSellerFilter={bestSellerFilter}
        hasActiveFilters={hasActiveFilters}
        onSearchChange={handleSearchChange}
        onStatusChange={handleStatusChange}
        onVegetarianChange={handleVegetarianChange}
        onBestSellerChange={handleBestSellerChange}
        onResetFilters={handleResetFilters}
      />

      <ProviderMealsGrid
        meals={meals}
        isLoading={isLoadingMeals}
        onEdit={openEdit}
        onDelete={openDelete}
        onToggleAvailability={openAvailability}
        onAddMeal={openCreate}
      />

      {pagination.totalPages > 1 && (
        <Pagination
          currentPage={pagination.currentPage}
          totalPages={pagination.totalPages}
          onPageChange={handlePageChange}
          className="pt-2"
          disabled={isPageChanging}
        />
      )}

      <ProviderMealFormModal
        open={createOpen}
        onClose={closeCreate}
        onSubmit={handleCreate}
        mode="create"
        categoryOptions={categoryOptions}
      />

      <ProviderMealFormModal
        open={Boolean(editTarget)}
        key={editTarget?.id ?? 'edit-empty'}
        onClose={closeEdit}
        onSubmit={handleEdit}
        mode="edit"
        categoryOptions={categoryOptions}
        defaultValues={editDefaultValues}
      />

      <ProviderMealDeleteDialog
        open={deleteOpen}
        mealId={deleteTarget?.id ?? null}
        mealName={deleteTarget?.name ?? ''}
        onClose={closeDelete}
        onDeleted={handleDeleted}
      />

      <ProviderMealAvailabilityDialog
        open={availabilityOpen}
        mealName={availabilityChange?.meal.name ?? ''}
        nextValue={availabilityChange?.nextValue ?? true}
        onClose={closeAvailability}
        onConfirm={handleAvailabilityConfirm}
        isLoading={isUpdatingAvailability}
      />
    </div>
  );
}

ProviderMealsClientView.displayName = 'ProviderMealsClientView';
