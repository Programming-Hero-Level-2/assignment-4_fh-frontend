import { RestaurantDetailsSection } from '@/components/customer/RestaurantDetailsSection';
import { RestaurantMealsSection } from '@/components/customer/RestaurantMealsSection';
import { getRestaurantById } from '@/services/provider';
import type { RestaurantDetailsData } from '@/components/customer/RestaurantDetailsSection';
import { getMealsByRestaurant } from '@/services/meal';
import {
  RESTAURANT_PLACEHOLDER_IMAGE,
  resolveImageSrc,
} from '@/lib/image-placeholders';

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
  console.log('--------------------------------------------------');
  console.log('Fetching restaurant details for ID:', id);
  console.log('Received slug:', slug);
  const restaurantResponse = await getRestaurantById(id);
  console.log('Fetched restaurant details:', restaurantResponse);
  const mealsData = await getMealsByRestaurant(id);
  console.log('Fetched meals for restaurant:', mealsData);
  console.log('--------------------------------------------------');
  // const [restaurantResponse, meals] = await Promise.all([
  //   getRestaurantById(id),
  //   getMealsByRestaurant(id),
  // ]);

  const restaurant = restaurantResponse as RestaurantResponse | null;
  console.log('Fetched restaurant details: [BOTTOM]', restaurant);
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

  const fallbackImage = RESTAURANT_PLACEHOLDER_IMAGE;

  const restaurantDetails: RestaurantDetailsData = {
    id: restaurant?.id ?? '',
    name: restaurant?.name ?? 'Unknown Restaurant',
    image: resolveImageSrc(
      restaurant?.logo ?? restaurant?.cover,
      fallbackImage,
    ),
    banner: resolveImageSrc(
      restaurant?.cover ?? restaurant?.logo,
      fallbackImage,
    ),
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
      <RestaurantMealsSection
        restaurant={restaurantDetails}
        meals={mealsData?.meals ?? []}
        pagination={
          mealsData?.pagination ?? {
            totalItems: 0,
            totalPages: 1,
            currentPage: 1,
            next: null,
            prev: null,
          }
        }
      />
    </div>
  );
};

export default RestaurantPage;
