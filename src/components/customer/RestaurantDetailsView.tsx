'use client';

import { useMemo, useState } from 'react';
import { Container } from '@/components/shared/Container';
import { MenuItemCard } from '@/components/customer/MenuItemCard';
import { CartSidebar } from '@/components/customer/CartSidebar';
import {
  Star,
  Clock,
  Truck,
  MapPin,
  ChevronLeft,
  Leaf,
  ShoppingBag,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { useCart } from '@/store/cart-context';
import Image from 'next/image';
import {
  RESTAURANT_PLACEHOLDER_IMAGE,
  resolveImageSrc,
} from '@/lib/image-placeholders';
import type {
  restaurants as restaurantsData,
  menuItems as menuItemsData,
} from '@/data/mock-data';

type Restaurant = (typeof restaurantsData)[number];
type MenuItem = (typeof menuItemsData)[number];

interface RestaurantDetailsViewProps {
  restaurant: Restaurant;
  items: MenuItem[];
}

export function RestaurantDetailsView({
  restaurant,
  items,
}: RestaurantDetailsViewProps) {
  const [bannerSrc, setBannerSrc] = useState(
    resolveImageSrc(restaurant.banner, RESTAURANT_PLACEHOLDER_IMAGE),
  );
  const [logoSrc, setLogoSrc] = useState(
    resolveImageSrc(restaurant.image, RESTAURANT_PLACEHOLDER_IMAGE),
  );

  const menuCategories = useMemo(
    () => Array.from(new Set(items.map((item) => item.category))),
    [items],
  );

  const [activeCategory, setActiveCategory] = useState(menuCategories[0] ?? '');
  const { totalItems, toggleCart } = useCart();

  const filteredItems = activeCategory
    ? items.filter((item) => item.category === activeCategory)
    : items;

  return (
    <div>
      <div className="relative h-52 sm:h-64 md:h-72 overflow-hidden bg-muted">
        <Image
          width={800}
          height={400}
          src={bannerSrc}
          alt={restaurant.name}
          className="h-full w-full object-cover"
          onError={() => setBannerSrc(RESTAURANT_PLACEHOLDER_IMAGE)}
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
                src={logoSrc}
                alt={restaurant.name}
                className="h-full w-full object-cover"
                onError={() => setLogoSrc(RESTAURANT_PLACEHOLDER_IMAGE)}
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
                {restaurant.tags.map((tag: string) => (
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

        <div className="flex gap-8 pb-16">
          <div className="flex-1 min-w-0">
            <div className="sticky top-16 z-30 bg-background/80 backdrop-blur-md border-b mb-6 -mx-4 px-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
              <div className="flex gap-1 overflow-x-auto scrollbar-hide py-2">
                {menuCategories.map((category) => (
                  <button
                    key={category}
                    onClick={() => setActiveCategory(category)}
                    className={`shrink-0 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      activeCategory === category
                        ? 'bg-primary text-white'
                        : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                    }`}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              {filteredItems.length === 0 ? (
                <p className="text-muted-foreground text-sm py-8 text-center">
                  No items in this category
                </p>
              ) : (
                filteredItems.map((item) => (
                  <MenuItemCard
                    key={item.id}
                    item={item}
                    restaurant={restaurant}
                  />
                ))
              )}
            </div>
          </div>

          <div className="hidden lg:block w-80 shrink-0">
            <CartSidebar restaurant={restaurant} />
          </div>
        </div>
      </Container>

      {totalItems > 0 && (
        <div className="lg:hidden fixed bottom-4 left-4 right-4 z-40">
          <Button
            className="w-full h-12 bg-primary hover:bg-primary/90 text-white rounded-xl shadow-lg flex items-center justify-between px-5"
            onClick={() => toggleCart(true)}
          >
            <span className="flex items-center gap-2">
              <ShoppingBag className="h-4 w-4" />
              View Cart
            </span>
            <span className="bg-white/20 rounded-md px-2 py-0.5 text-sm font-bold">
              {totalItems} items
            </span>
          </Button>
        </div>
      )}
    </div>
  );
}
