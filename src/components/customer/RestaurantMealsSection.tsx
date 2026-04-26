'use client';

import { useMemo, useState } from 'react';
import { ShoppingBag } from 'lucide-react';
import { Container } from '@/components/shared/Container';
import { MenuItemCard } from '@/components/customer/MenuItemCard';
import { CartSidebar } from '@/components/customer/CartSidebar';
import { Button } from '@/components/ui/button';
import { useCart } from '@/store/cart-context';
import type { Meal, MenuItem, PaginationType, Restaurant } from '@/types';
import {
  MEAL_PLACEHOLDER_IMAGE,
  resolveImageSrc,
} from '@/lib/image-placeholders';

interface RestaurantMealsSectionProps {
  restaurant: Restaurant;
  meals: Meal[];
  pagination: PaginationType;
}

export function RestaurantMealsSection({
  restaurant,
  meals,
}: RestaurantMealsSectionProps) {
  const items = useMemo<MenuItem[]>(
    () =>
      meals?.map((meal) => ({
        id: meal.id,
        restaurantId: restaurant.id,
        name: meal.name,
        description: meal.description,
        price: meal.price,
        image: resolveImageSrc(meal.image, MEAL_PLACEHOLDER_IMAGE),
        category: meal.category || 'General',
        isVeg: meal.isVeg,
        isPopular: meal.orders > 20,
        isBestSeller: meal.orders > 50,
        discount: meal.discount,
        discountType: meal.discountType,
        preparationTime: meal.preparationTime,
      })),
    [meals, restaurant.id],
  );

  const menuCategories = useMemo(
    () => Array.from(new Set(items?.map((item) => item.category))),
    [items],
  );

  const [activeCategory, setActiveCategory] = useState(menuCategories[0] ?? '');
  const { totalItems, toggleCart } = useCart();
console.log('RESTAURANT MEALS:>>', meals, items);
  const filteredItems = activeCategory
    ? items?.filter((item) => item.category === activeCategory)
    : items;

  return (
    <>
      <Container>
        <div className="flex gap-8 pb-16">
          <div className="flex-1 min-w-0">
            <div className="sticky top-16 z-30 bg-background/80 backdrop-blur-md border-b mb-6 -mx-4 px-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
              <div className="flex gap-1 overflow-x-auto scrollbar-hide py-2">
                {menuCategories.map((category) => (
                  <Button
                    variant={'ghost'}
                    key={category}
                    onClick={() => setActiveCategory(category)}
                    className={`cursor-pointer shrink-0 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      activeCategory === category
                        ? 'bg-primary! text-white!'
                        : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                    }`}
                  >
                    {category}
                  </Button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              {filteredItems?.length === 0 ? (
                <p className="text-muted-foreground text-sm py-8 text-center">
                  No meals in this category
                </p>
              ) : (
                filteredItems?.map((item) => (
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
    </>
  );
}
