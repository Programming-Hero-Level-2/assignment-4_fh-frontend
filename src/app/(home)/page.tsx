import { CartDrawer } from '@/components/customer/CartDrawer';
import { RestaurantCardSkeletonGrid } from '@/components/customer/RestaurantCardSkeleton';
import { HomeCategoriesSection } from '@/components/modules/home/HomeCategoriesSection';
import { HomeDesktopFiltersSidebar } from '@/components/modules/home/HomeDesktopFiltersSidebar';
import { HomeFeaturedRestaurantsSection } from '@/components/modules/home/HomeFeaturedRestaurantsSection';
import { HomeHeroSection } from '@/components/modules/home/HomeHeroSection';
import { HomeRestaurantsSection } from '@/components/modules/home/HomeRestaurantsSection';
import { Container } from '@/components/shared/Container';
import { getCuisines } from '@/services/cuisine';
import { getRestaurants } from '@/services/provider';
import { Suspense } from 'react';

interface HomePageProps {
  searchParams: Promise<Record<string, string | undefined>>;
}

interface RestaurantsContentProps {
  searchParams: Record<string, string | undefined>;
  cuisineWithPagination: {
    cuisines: string[];
    pagination: {
      totalItems: number;
      totalPages: number;
      currentPage: number;
      next: number | null;
      prev: number | null;
    };
  };
}

const HomeRestaurantsContent = async ({
  searchParams,
  cuisineWithPagination,
}: RestaurantsContentProps) => {
  const selectedCuisineSlugs = searchParams.cuisines
    ? searchParams.cuisines
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean)
    : undefined;

  const restaurants = await getRestaurants({
    filter: {
      name: searchParams.search || undefined,
      category: selectedCuisineSlugs,
      priceRange: searchParams.priceRange || undefined,
      rating: searchParams.rating || undefined,
      isVeg:
        searchParams.isVeg !== undefined
          ? searchParams.isVeg === 'true'
          : undefined,
      maxDeliveryTime: searchParams.maxDeliveryTime
        ? parseInt(searchParams.maxDeliveryTime, 10)
        : undefined,
      isOpen:
        searchParams.isOpen !== undefined
          ? searchParams.isOpen === 'true'
          : undefined,
    },
    pagination: {
      page: parseInt(searchParams.page as string, 10) || 1,
      pageSize: 10,
    },
    sort: {
      sortBy: (searchParams.sortBy as string) || 'name',
      sortType: (searchParams.sortType as string) || 'asc',
    },
  });

  return (
    <HomeRestaurantsSection
      restaurants={restaurants?.providers}
      restaurantsPagination={restaurants?.pagination}
      cuisineWithPagination={cuisineWithPagination}
    />
  );
};

const HomePage = async (props: HomePageProps) => {
  const searchParams = await props.searchParams;
  const hasActiveSearch = !!searchParams.search;
  const restaurantsSuspenseKey = JSON.stringify({
    search: searchParams.search ?? '',
    cuisines: searchParams.cuisines ?? '',
    priceRange: searchParams.priceRange ?? '',
    rating: searchParams.rating ?? '',
    isVeg: searchParams.isVeg ?? '',
    maxDeliveryTime: searchParams.maxDeliveryTime ?? '',
    isOpen: searchParams.isOpen ?? '',
    page: searchParams.page ?? '1',
    sortBy: searchParams.sortBy ?? 'name',
    sortType: searchParams.sortType ?? 'asc',
  });

  const cuisineResponse = await getCuisines({
    pageSize: parseInt(searchParams.cuisinePageSize as string, 10) || 10,
    page: 1,
  });

  const browseCategories = cuisineResponse.cuisines.map((cuisine) => ({
    id: cuisine.id,
    name: cuisine.name,
    icon: '🍽️',
    image: cuisine.imageUrl,
    slug: cuisine.slug,
    itemCount: 0,
  }));

  const cuisines =
    cuisineResponse.cuisines.map((cuisine) => cuisine.name) ?? [];

  const cuisineWithPagination = {
    cuisines,
    pagination: cuisineResponse.pagination,
  };

  return (
    <div className="flex min-h-screen flex-col">
      {!hasActiveSearch && <HomeHeroSection />}

      <main className="flex-1 bg-muted/30">
        <Container className="py-10">
          <div className="flex items-start gap-8">
            <HomeDesktopFiltersSidebar
              cuisineWithPagination={cuisineWithPagination}
            />

            <div className="min-w-0 flex-1">
              {!hasActiveSearch && (
                <HomeCategoriesSection categories={browseCategories} />
              )}
              <HomeFeaturedRestaurantsSection />
              <Suspense
                key={restaurantsSuspenseKey}
                fallback={<RestaurantCardSkeletonGrid count={2} />}
              >
                <HomeRestaurantsContent
                  searchParams={searchParams}
                  cuisineWithPagination={cuisineWithPagination}
                />
              </Suspense>
            </div>
          </div>
        </Container>
      </main>

      <CartDrawer />
    </div>
  );
};

export default HomePage;
