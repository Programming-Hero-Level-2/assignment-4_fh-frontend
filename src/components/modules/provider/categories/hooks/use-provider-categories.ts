'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import {
  createMealCategory,
  deleteMealCategory,
  getMealCategories,
  updateMealCategory,
  updateMealCategoryStatus,
} from '@/services/meal-category';
import type { MealCategoryStatus } from '@/types/meal-category';
import { getProviderCategorySummary } from '../lib/category-summary';
import {
  mapMealCategoryToProviderCategory,
  DEFAULT_CATEGORY_ICON,
} from '../lib/category-mappers';
import type {
  ProviderCategory,
  ProviderCategoryFormValues,
  ProviderCategoryStatusFilter,
  ProviderCategoriesPagination,
} from '../lib/types';

const CATEGORY_PAGE_SIZE = 9;

const defaultPagination: ProviderCategoriesPagination = {
  totalItems: 0,
  totalPages: 1,
  currentPage: 1,
  next: null,
  prev: null,
};

type UseProviderCategoriesParams = {
  searchText: string;
  currentPage: number;
  statusFilter: ProviderCategoryStatusFilter;
  onPageChange: (page: number) => void;
};

export const useProviderCategories = ({
  searchText,
  currentPage,
  statusFilter,
  onPageChange,
}: UseProviderCategoriesParams) => {
  const [categories, setCategories] = useState<ProviderCategory[]>([]);
  const [pagination, setPagination] =
    useState<ProviderCategoriesPagination>(defaultPagination);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshToken, setRefreshToken] = useState(0);
  const requestIdRef = useRef(0);

  const refreshCategories = useCallback(() => {
    setRefreshToken((value) => value + 1);
  }, []);

  const loadCategories = useCallback(
    async (pageToLoad = currentPage) => {
      const requestId = ++requestIdRef.current;
      setIsLoading(true);

      try {
        const response = await getMealCategories({
          page: pageToLoad,
          pageSize: CATEGORY_PAGE_SIZE,
          name: searchText,
          status: statusFilter === 'ALL' ? undefined : statusFilter,
        });

        if (requestId !== requestIdRef.current) {
          return;
        }

        setCategories(
          response.mealCategories.map(mapMealCategoryToProviderCategory),
        );
        setPagination(response.pagination);
      } catch (error) {
        if (requestId !== requestIdRef.current) {
          return;
        }

        console.error(error);
        toast.error('Failed to load categories.');
      } finally {
        if (requestId === requestIdRef.current) {
          setIsLoading(false);
        }
      }
    },
    [currentPage, searchText, statusFilter],
  );

  useEffect(() => {
    void loadCategories();
  }, [loadCategories, refreshToken]);

  const summary = useMemo(
    () => getProviderCategorySummary(categories, pagination.totalItems),
    [categories, pagination.totalItems],
  );

  const createCategory = useCallback(
    async (data: ProviderCategoryFormValues) => {
      try {
        await createMealCategory({
          name: data.name,
          status: 'ACTIVE',
          description: data.description || null,
        });

        toast.success(`Category "${data.name}" created successfully.`);
        if (currentPage !== 1) {
          onPageChange(1);
        } else {
          refreshCategories();
        }
      } catch (error) {
        console.error(error);
        toast.error('Failed to create category.');
      }
    },
    [currentPage, onPageChange, refreshCategories],
  );

  const updateCategory = useCallback(
    async (categoryId: string, data: ProviderCategoryFormValues) => {
      try {
        await updateMealCategory(categoryId, {
          name: data.name,
          description: data.description || null,
        });

        toast.success(`Category "${data.name}" updated successfully.`);
        refreshCategories();
      } catch (error) {
        console.error(error);
        toast.error('Failed to update category.');
      }
    },
    [refreshCategories],
  );

  const deleteCategory = useCallback(
    async (categoryId: string, categoryName: string) => {
      try {
        await deleteMealCategory(categoryId);
        toast.success(`Category "${categoryName}" deleted successfully.`);

        const nextPage =
          categories.length === 1 && currentPage > 1
            ? currentPage - 1
            : currentPage;

        if (nextPage !== currentPage) {
          onPageChange(nextPage);
        } else {
          refreshCategories();
        }
      } catch (error) {
        console.error(error);
        toast.error('Failed to delete category.');
      }
    },
    [categories.length, currentPage, onPageChange, refreshCategories],
  );

  const toggleCategoryStatus = useCallback(
    async (category: ProviderCategory) => {
      try {
        const nextStatus: MealCategoryStatus =
          category.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';

        await updateMealCategoryStatus(category.id, nextStatus);

        toast.success(
          `"${category.name}" set to ${nextStatus === 'ACTIVE' ? 'Active' : 'Inactive'}`,
        );
        refreshCategories();
      } catch (error) {
        console.error(error);
        toast.error('Failed to update category status.');
      }
    },
    [refreshCategories],
  );

  return {
    categories,
    defaultCategoryIcon: DEFAULT_CATEGORY_ICON,
    pagination,
    summary,
    isLoading,
    createCategory,
    updateCategory,
    deleteCategory,
    toggleCategoryStatus,
  };
};
