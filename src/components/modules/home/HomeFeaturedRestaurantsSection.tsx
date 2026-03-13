import { RestaurantCarousel } from '@/components/customer/RestaurantCarousel';
import { getFeaturedRestaurants } from '@/services/provider';

export const HomeFeaturedRestaurantsSection = async () => {
  const featuredRestaurants = await getFeaturedRestaurants({});

  console.log('Fetched featured restaurants:>>', featuredRestaurants);

  if (featuredRestaurants?.providers.length === 0) {
    return null;
  }

  return (
    <section className="mb-10 border-b pb-10">
      <div className="mb-5">
        <h2 className="text-xl font-bold text-foreground">
          ⭐ Featured Restaurants
        </h2>
        <p className="mt-0.5 text-sm text-muted-foreground">
          Hand-picked favourites near you
        </p>
      </div>

      <RestaurantCarousel restaurants={featuredRestaurants?.providers} />
    </section>
  );
};
