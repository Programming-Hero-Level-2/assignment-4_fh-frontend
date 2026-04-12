'use client';

import { useState } from 'react';
import { Pagination } from '@/components/customer/Pagination';
import { CategoryCard } from '@/components/shared/CategoryCard';
import { DeleteModal } from '@/components/shared/DeleteModal';
import { ProviderCategoriesEmptyState } from '@/components/modules/provider/categories/components/provider-categories-empty-state';
import { ProviderCategoriesFilters } from '@/components/modules/provider/categories/components/provider-categories-filters';
import { ProviderCategoriesHeader } from '@/components/modules/provider/categories/components/provider-categories-header';
import { ProviderCategoriesSkeleton } from '@/components/modules/provider/categories/components/provider-categories-skeleton';
import { ProviderCategoriesSummary } from '@/components/modules/provider/categories/components/provider-categories-summary';
import { ProviderCategoryFormModal } from '@/components/modules/provider/categories/components/provider-category-form-modal';
import { ProviderCategoryStatusDialog } from '@/components/modules/provider/categories/components/provider-category-status-dialog';
import { useProviderCategories } from '@/components/modules/provider/categories/hooks/use-provider-categories';
import { useAdminCuisineQueryParams } from '@/hooks/use-admin-cuisine-query-params';
import type {
  ProviderCategory,
  ProviderCategoryFormValues,
  ProviderCategoryStatusFilter,
} from '@/components/modules/provider/categories/lib/types';

export default function ProviderCategoriesPage() {
  const [createOpen, setCreateOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<ProviderCategory | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ProviderCategory | null>(
    null,
  );
  const [toggleTarget, setToggleTarget] = useState<ProviderCategory | null>(
    null,
  );

  const {
    search,
    statusFilter,
    currentPage,
    handleSearchChange,
    handleStatusChange,
    handlePageChange,
    resetFilters,
  } = useAdminCuisineQueryParams();

  const providerStatusFilter = statusFilter as ProviderCategoryStatusFilter;

  const {
    categories,
    defaultCategoryIcon,
    pagination,
    summary,
    isLoading,
    createCategory,
    updateCategory,
    deleteCategory,
    toggleCategoryStatus,
  } = useProviderCategories({
    searchText: search,
    currentPage,
    statusFilter: providerStatusFilter,
    onPageChange: handlePageChange,
  });

  const hasActiveFilters =
    search.trim().length > 0 || providerStatusFilter !== 'ALL';

  const handleProviderStatusChange = (value: ProviderCategoryStatusFilter) => {
    handleStatusChange(value);
  };

  const handleCreateCategory = async (data: ProviderCategoryFormValues) => {
    await createCategory(data);
    setCreateOpen(false);
  };

  const handleEditCategory = async (data: ProviderCategoryFormValues) => {
    if (!editTarget) {
      return;
    }

    await updateCategory(editTarget.id, data);
    setEditTarget(null);
  };

  const handleDeleteCategory = async () => {
    if (!deleteTarget) {
      return;
    }

    await deleteCategory(deleteTarget.id, deleteTarget.name);
    setDeleteTarget(null);
  };

  const handleToggleCategory = async () => {
    if (!toggleTarget) {
      return;
    }

    await toggleCategoryStatus(toggleTarget);
    setToggleTarget(null);
  };

  return (
    <div className="flex min-h-[calc(100vh-10rem)] flex-col">
      <div className="space-y-6">
        <div className="sticky top-0 z-10 -mx-1 bg-background/95 px-1 pb-4 pt-1 backdrop-blur supports-[backdrop-filter]:bg-background/80">
          <div className="space-y-6">
            <ProviderCategoriesHeader
              onAddCategory={() => setCreateOpen(true)}
            />

            <ProviderCategoriesSummary
              total={summary.total}
              active={summary.active}
              inactive={summary.inactive}
            />

            <ProviderCategoriesFilters
              searchText={search}
              statusFilter={providerStatusFilter}
              hasActiveFilters={hasActiveFilters}
              onSearchChange={handleSearchChange}
              onStatusChange={handleProviderStatusChange}
              onResetFilters={resetFilters}
            />
          </div>
        </div>

        {isLoading ? (
          <ProviderCategoriesSkeleton />
        ) : categories.length === 0 ? (
          <ProviderCategoriesEmptyState
            onAddCategory={() => setCreateOpen(true)}
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => (
              <CategoryCard
                key={category.id}
                emoji={defaultCategoryIcon}
                name={category.name}
                description={category.description ?? ''}
                countBadge="-"
                isActive={category.isActive}
                activeLabel="Visible on menu"
                inactiveLabel="Hidden from menu"
                onEdit={() => setEditTarget(category)}
                onDelete={() => setDeleteTarget(category)}
                onToggle={() => setToggleTarget(category)}
              />
            ))}
          </div>
        )}
      </div>

      <div className="mt-auto pt-8">
        {!isLoading && pagination.totalPages > 1 && (
          <Pagination
            currentPage={pagination.currentPage}
            totalPages={pagination.totalPages}
            onPageChange={handlePageChange}
          />
        )}
      </div>

      <ProviderCategoryFormModal
        open={createOpen}
        mode="create"
        onClose={() => setCreateOpen(false)}
        onSubmit={handleCreateCategory}
      />

      <ProviderCategoryFormModal
        open={Boolean(editTarget)}
        mode="edit"
        defaultValues={{
          name: editTarget?.name ?? '',
          description: editTarget?.description ?? '',
        }}
        onClose={() => setEditTarget(null)}
        onSubmit={handleEditCategory}
      />

      <DeleteModal
        open={Boolean(deleteTarget)}
        itemName={deleteTarget?.name}
        itemType="Category"
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteCategory}
      />

      <ProviderCategoryStatusDialog
        open={Boolean(toggleTarget)}
        category={toggleTarget}
        onClose={() => setToggleTarget(null)}
        onConfirm={handleToggleCategory}
      />
    </div>
  );
}
