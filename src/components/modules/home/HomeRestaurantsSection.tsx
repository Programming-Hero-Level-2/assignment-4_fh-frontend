'use client';
import { RestaurantCard } from '@/components/customer/RestaurantCard';
import { HomeMobileFiltersSheet } from '@/components/modules/home/HomeMobileFiltersSheet';
import { HomeRestaurantsEmptyState } from '@/components/modules/home/HomeRestaurantsEmptyState';
import { getRestaurants } from '@/services/provider';
import { HOME_CATEGORIES } from './home.constants';
import type { PaginationType } from '@/types';
import { Pagination } from '@/components/customer/Pagination';
import { usePagination } from '@/hooks/use-pagination';
import { Skeleton } from '@/components/ui/skeleton';
import { Suspense } from 'react';

interface HomeRestaurantsSectionProps {
  restaurants: Awaited<ReturnType<typeof getRestaurants>>['providers'];
  restaurantsPagination: PaginationType;
  cuisineWithPagination: {
    cuisines: string[];
    pagination: PaginationType;
  };
}
export const HomeRestaurantsSection = ({
  restaurants,
  restaurantsPagination,
  cuisineWithPagination,
}: HomeRestaurantsSectionProps) => {
  const filters = { category: [] };

  const { totalPages, currentPage, handlePageChange } = usePagination(
    restaurantsPagination,
  );

  const heading =
    filters.category.length > 0
      ? `${filters.category
          .map(
            (category) =>
              HOME_CATEGORIES.find((item) => item.slug === category)?.name,
          )
          .filter(Boolean)
          .join(', ')} Restaurants`
      : 'All Restaurants';

  return (
    <section>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-foreground">{heading}</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {restaurants.length} restaurant
            {restaurants.length !== 1 ? 's' : ''} found
          </p>
        </div>

        <HomeMobileFiltersSheet cuisineWithPagination={cuisineWithPagination} />
      </div>

      {cuisineWithPagination.pagination.totalItems === 0 ? (
        <HomeRestaurantsEmptyState />
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {restaurants?.map((restaurant) => (
            <RestaurantCard key={restaurant.id} restaurant={restaurant} />
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={handlePageChange}
          className="mt-10"
        />
      )}
    </section>
  );
};

HomeRestaurantsSection.displayName = 'HomeRestaurantsSection';
