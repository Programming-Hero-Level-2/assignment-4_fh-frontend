'use client';

import { useMemo } from 'react';
import {
  HOME_PAGE_SIZE,
  HOME_RESTAURANTS,
} from '@/components/modules/home/home.constants';
import type { HomeRestaurantFiltersResult } from '@/components/modules/home/home.types';
import { useHomeFilterQueryParams } from '@/hooks/use-home-filter-query-params';

function getRestaurantDeliveryTimeLimit(deliveryTime: string) {
  return Number.parseInt(deliveryTime.split('-')[1] ?? '60', 10);
}

export function useHomeRestaurantFilters(): HomeRestaurantFiltersResult {
  const {
    filters,
    search,
    currentPage,
    activeFilterCount,
    handleFiltersChange,
    handleSearchChange,
    handlePageChange,
    resetFilters,
  } = useHomeFilterQueryParams();

  const filteredRestaurants = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return HOME_RESTAURANTS.filter((restaurant) => {
      if (
        normalizedSearch &&
        !restaurant.name.toLowerCase().includes(normalizedSearch) &&
        !restaurant.cuisine.some((cuisine) =>
          cuisine.toLowerCase().includes(normalizedSearch),
        )
      ) {
        return false;
      }

      if (
        filters.category.length > 0 &&
        !filters.category.some((category) =>
          (restaurant.categories ?? []).includes(category),
        )
      ) {
        return false;
      }

      if (
        filters.priceRange.length > 0 &&
        !filters.priceRange.includes(restaurant.priceRange ?? '')
      ) {
        return false;
      }

      if (
        filters.rating.length > 0 &&
        !filters.rating.some((rating) => restaurant.rating >= rating)
      ) {
        return false;
      }

      if (filters.isVeg && !restaurant.isVeg) {
        return false;
      }

      if (
        getRestaurantDeliveryTimeLimit(restaurant.deliveryTime) >
        filters.maxDeliveryTime
      ) {
        return false;
      }

      return true;
    });
  }, [filters, search]);

  const totalPages = Math.ceil(filteredRestaurants.length / HOME_PAGE_SIZE);

  const paginatedRestaurants = filteredRestaurants.slice(
    (currentPage - 1) * HOME_PAGE_SIZE,
    currentPage * HOME_PAGE_SIZE,
  );

  return {
    filters,
    search,
    activeFilterCount,
    currentPage,
    totalPages,
    filteredRestaurantsCount: filteredRestaurants.length,
    paginatedRestaurants,
    handleFiltersChange,
    handleSearchChange,
    handlePageChange,
    resetFilters,
  };
}
