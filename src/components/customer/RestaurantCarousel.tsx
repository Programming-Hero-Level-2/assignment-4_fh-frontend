'use client';

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';
import { RestaurantCard } from '@/components/customer/RestaurantCard';
import { Restaurant } from '@/types/provider';

interface RestaurantCarouselProps {
  restaurants: Pick<
    Restaurant,
    | 'id'
    | 'name'
    | 'slug'
    | 'cover'
    | 'cuisines'
    | 'deliveryTime'
    | 'openingHours'
    | 'closingHours'
    | 'deliveryFee'
    | 'isVeg'
    | 'isOpen'
  >[];
}

export function RestaurantCarousel({ restaurants }: RestaurantCarouselProps) {
  return (
    <Carousel opts={{ align: 'start', loop: false }} className="w-full">
      <CarouselContent className="-ml-4">
        {restaurants.map((restaurant) => (
          <CarouselItem
            key={restaurant.id}
            className="pl-4 basis-4/5 sm:basis-1/2 lg:basis-1/3 xl:basis-1/4"
          >
            <RestaurantCard restaurant={restaurant} />
          </CarouselItem>
        ))}
      </CarouselContent>
      <CarouselPrevious className="-left-4 hidden sm:flex" />
      <CarouselNext className="-right-4 hidden sm:flex" />
    </Carousel>
  );
}
