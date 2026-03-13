'use client';
import { Pagination } from '@/components/customer/Pagination';
import { RestaurantCard } from '@/components/customer/RestaurantCard';
import { HomeMobileFiltersSheet } from '@/components/modules/home/HomeMobileFiltersSheet';
import { HomeRestaurantsEmptyState } from '@/components/modules/home/HomeRestaurantsEmptyState';
import { useHomeRestaurantFilters } from '@/hooks/use-home-restaurant-filters';
import { HOME_CATEGORIES } from './home.constants';
import { getRestaurants } from '@/services/provider';

interface HomeRestaurantsSectionProps {
  restaurants: Awaited<ReturnType<typeof getRestaurants>>['providers'];
}

export const HomeRestaurantsSection = ({
  restaurants,
}: HomeRestaurantsSectionProps) => {
  const {
    filters,
    currentPage,
    totalPages,
    filteredRestaurantsCount,
    paginatedRestaurants,
    handlePageChange,
  } = useHomeRestaurantFilters();

  const isLoading = restaurants === undefined;
  console.log('HomeRestaurantsSection - restaurants prop:', restaurants);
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
            {filteredRestaurantsCount} restaurant
            {filteredRestaurantsCount !== 1 ? 's' : ''} found
          </p>
        </div>

        <HomeMobileFiltersSheet />
      </div>

      {isLoading ? (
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
