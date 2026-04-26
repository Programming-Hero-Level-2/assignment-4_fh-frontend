import Link from 'next/link';
import { Star, Clock, Truck, Leaf } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { buildRestaurantDetailsPath } from '@/utils/url';
import {
  RESTAURANT_PLACEHOLDER_IMAGE,
  resolveImageSrc,
} from '@/lib/image-placeholders';

interface RestaurantCardProps {
  restaurant: {
    id: string;
    name: string;
    slug: string;
    cover?: string | null;
    cuisines: string[];
    deliveryTime: string | number;
    deliveryFee: number;
    isOpen: boolean;
    isVeg?: boolean;
    openingHours?: string;
    closingHours?: string;
    minimumOrder?: number;
  };
}

export function RestaurantCard({ restaurant }: RestaurantCardProps) {
  console.log('Rendering RestaurantCard for:', restaurant);
  return (
    <Link
      href={buildRestaurantDetailsPath({
        id: restaurant.id,
        slug: restaurant.slug,
        name: restaurant.name,
      })}
      className={cn('group block', restaurant.isOpen ? '' : 'opacity-70')}
    >
      <div className="rounded-2xl border bg-card overflow-hidden shadow-sm hover:shadow-md transition-all duration-200 hover:-translate-y-0.5">
        {/* Image */}
        <div className="relative h-44 overflow-hidden bg-muted">
          <Image
            width={300}
            height={300}
            src={resolveImageSrc(
              restaurant.cover,
              RESTAURANT_PLACEHOLDER_IMAGE,
            )}
            alt={restaurant.name}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            loading="lazy"
          />
          {/* Badges */}
          <div className="absolute top-2.5 left-2.5 flex gap-1.5 flex-wrap">
            {restaurant.isVeg && (
              <Badge className="bg-green-500 text-white text-[10px] px-2 py-0.5 rounded-full font-semibold gap-0.5">
                <Leaf className="h-2.5 w-2.5" />
                Veg
              </Badge>
            )}
            {!restaurant.isOpen && (
              <Badge
                variant="secondary"
                className="text-[10px] px-2 py-0.5 rounded-full bg-black/60 text-white"
              >
                Closed
              </Badge>
            )}
          </div>
          {/* Delivery fee badge */}
          {restaurant.deliveryFee === 0 && (
            <div className="absolute top-2.5 right-2.5">
              <Badge className="bg-green-500 text-white text-[10px] px-2 py-0.5 rounded-full font-semibold">
                Free delivery
              </Badge>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-3.5">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h3 className="font-semibold text-sm text-foreground truncate group-hover:text-primary transition-colors">
                {restaurant.name}
              </h3>
              <p className="text-xs text-muted-foreground mt-1.5 truncate">
                {restaurant?.cuisines?.map((c) => c).join(' . ')}
              </p>
            </div>
            {/* Rating */}
            <div className="flex items-center gap-1 shrink-0 rounded-lg bg-green-50 dark:bg-green-950/30 px-2 py-1">
              <Star className="h-3 w-3 fill-green-500 text-green-500" />
              <span className="text-xs font-semibold text-green-700 dark:text-green-400">
                {(restaurant as { rating?: number }).rating ?? 4.5}
              </span>
            </div>
          </div>

          {/* Tags */}
          {/* {restaurant?.tags?.length > 0 && (
            <div className="mt-2 flex gap-1 flex-wrap">
              {restaurant?.tags?.slice(0, 2).map((tag) => (
                <span
                  key={tag}
                  className="text-[10px] bg-muted text-muted-foreground px-2 py-0.5 rounded-full"
                >
                  {tag}
                </span>
              ))}
            </div>
          )} */}

          {/* Meta */}
          <div className="mt-3 flex items-center gap-3 text-xs text-muted-foreground border-t pt-3">
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {restaurant.deliveryTime} min
            </span>
            <span className="flex items-center gap-1">
              <Truck className="h-3 w-3" />
              {restaurant.deliveryFee === 0
                ? 'Free'
                : `$${restaurant.deliveryFee.toFixed(2)}`}
            </span>
            {/* <span className="ml-auto text-[10px] capitalize font-medium px-1.5 py-0.5 rounded bg-muted">
              {restaurant.priceRange === 'budget'
                ? '$'
                : restaurant.priceRange === 'mid'
                  ? '$$'
                  : '$$$'}
            </span> */}
          </div>
        </div>
      </div>
    </Link>
  );
}
