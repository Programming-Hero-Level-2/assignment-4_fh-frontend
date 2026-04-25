import { notFound, redirect } from 'next/navigation';
import { RestaurantDetailsSection } from '@/components/customer/RestaurantDetailsSection';
import { RestaurantMealsSection } from '@/components/customer/RestaurantMealsSection';
import { getMealsByRestaurant, getRestaurantById } from '@/services/provider';
import type { RestaurantDetailsData } from '@/components/customer/RestaurantDetailsSection';
import { buildRestaurantDetailsPath, getRestaurantSlug } from '@/utils/url';

interface PageProps {
  params: Promise<{ id: string; slug: string }>;
}

type RestaurantResponse = {
  id: string;
  name: string;
  slug?: string;
  cover?: string | null;
  logo?: string | null;
  cuisines?: string[];
  rating?: number;
  reviewCount?: number;
  deliveryTime?: string | number;
  deliveryFee?: number;
  minOrder?: number;
  isVeg?: boolean;
  isOpen?: boolean;
  address?: string;
};

const RestaurantPage = async ({ params }: PageProps) => {
  const { id, slug } = await params;

  const [restaurantResponse, meals] = await Promise.all([
    getRestaurantById(id),
    getMealsByRestaurant(id),
  ]);

  const restaurant = restaurantResponse as RestaurantResponse | null;
  // if (!restaurant) notFound();

  // const canonicalSlug = getRestaurantSlug({
  //   id: restaurant.id,
  //   slug: restaurant.slug,
  //   name: restaurant.name,
  // });

  // if (slug !== canonicalSlug) {
  //   redirect(
  //     buildRestaurantDetailsPath({
  //       id: restaurant.id,
  //       slug: restaurant.slug,
  //       name: restaurant.name,
  //     }),
  //   );
  // }

  const fallbackImage = 'https://via.placeholder.com/800x400?text=Restaurant';

  const restaurantDetails: RestaurantDetailsData = {
    id: restaurant?.id ?? '',
    name: restaurant?.name ?? 'Unknown Restaurant',
    image: restaurant?.logo ?? restaurant?.cover ?? fallbackImage,
    banner: restaurant?.cover ?? restaurant?.logo ?? fallbackImage,
    cuisine: restaurant?.cuisines ?? [],
    rating: restaurant?.rating ?? 0,
    reviewCount: restaurant?.reviewCount ?? 0,
    deliveryTime: String(restaurant?.deliveryTime ?? ''),
    deliveryFee: Number(restaurant?.deliveryFee ?? 0),
    isVeg: Boolean(restaurant?.isVeg),
    isOpen: Boolean(restaurant?.isOpen),
    address: restaurant?.address ?? 'Address not available',
    tags: [],
  };

  return (
    <div>
      <RestaurantDetailsSection restaurant={restaurantDetails} />
      <RestaurantMealsSection restaurant={restaurantDetails} meals={meals} />
    </div>
  );
};

export default RestaurantPage;
