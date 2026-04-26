import { Container } from '@/components/shared/Container';
import { Star, Clock, Truck, MapPin, ChevronLeft, Leaf } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import Image from 'next/image';
import {
  RESTAURANT_PLACEHOLDER_IMAGE,
  resolveImageSrc,
} from '@/lib/image-placeholders';

export interface RestaurantDetailsData {
  id: string;
  name: string;
  image: string;
  banner: string;
  cuisine: string[];
  rating: number;
  reviewCount: number;
  deliveryTime: string;
  deliveryFee: number;
  isVeg: boolean;
  isOpen: boolean;
  address: string;
  tags: string[];
}

interface RestaurantDetailsSectionProps {
  restaurant: RestaurantDetailsData;
}

export function RestaurantDetailsSection({
  restaurant,
}: RestaurantDetailsSectionProps) {
  return (
    <>
      <div className="relative h-52 sm:h-64 md:h-72 overflow-hidden bg-muted">
        <Image
          width={800}
          height={400}
          src={resolveImageSrc(restaurant.banner, RESTAURANT_PLACEHOLDER_IMAGE)}
          alt={restaurant.name}
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-linear-to-t from-black/70 via-black/20 to-transparent" />
        <Container className="absolute bottom-0 left-0 right-0 pb-5">
          <Button
            variant="ghost"
            size="sm"
            className="mb-3 text-white hover:text-white hover:bg-white/20 gap-1"
            asChild
          >
            <Link href="/">
              <ChevronLeft className="h-4 w-4" /> Back
            </Link>
          </Button>
        </Container>
      </div>

      <Container>
        <div className="relative -mt-6 mb-6 rounded-2xl border bg-card p-5 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-start gap-4">
            <div className="h-16 w-16 rounded-xl overflow-hidden border bg-muted shrink-0">
              <Image
                width={64}
                height={64}
                src={resolveImageSrc(
                  restaurant.image,
                  RESTAURANT_PLACEHOLDER_IMAGE,
                )}
                alt={restaurant.name}
                className="h-full w-full object-cover"
              />
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h1 className="text-xl font-bold text-foreground">
                      {restaurant.name}
                    </h1>
                    {!restaurant.isOpen && (
                      <Badge variant="destructive" className="text-xs">
                        Closed
                      </Badge>
                    )}
                    {restaurant.isVeg && (
                      <Badge className="bg-green-500 text-white text-xs gap-1">
                        <Leaf className="h-3 w-3" /> Pure Veg
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground mt-0.5">
                    {restaurant.cuisine.join(' · ')}
                  </p>
                </div>

                <div className="flex flex-col items-center shrink-0 rounded-xl bg-green-50 dark:bg-green-950/40 px-3 py-2">
                  <div className="flex items-center gap-1 text-green-700 dark:text-green-400">
                    <Star className="h-4 w-4 fill-current" />
                    <span className="text-base font-bold">
                      {restaurant.rating}
                    </span>
                  </div>
                  <span className="text-[10px] text-green-600 dark:text-green-500">
                    {restaurant.reviewCount.toLocaleString()} reviews
                  </span>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap gap-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-primary" />
                  {restaurant.deliveryTime}
                </span>
                <span className="flex items-center gap-1.5">
                  <Truck className="h-4 w-4 text-primary" />
                  {restaurant.deliveryFee === 0
                    ? 'Free delivery'
                    : `$${restaurant.deliveryFee.toFixed(2)} delivery`}
                </span>
                <span className="flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-primary" />
                  {restaurant.address}
                </span>
              </div>

              <div className="mt-3 flex gap-1.5 flex-wrap">
                {restaurant.tags.map((tag) => (
                  <span
                    key={tag}
                    className="text-xs bg-muted text-muted-foreground px-2.5 py-1 rounded-full"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </Container>
    </>
  );
}
