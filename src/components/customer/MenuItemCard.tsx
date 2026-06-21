'use client';

import { useState } from 'react';
import { Plus, Flame, Leaf } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { MenuItem, Restaurant } from '@/types';
import { useCart } from '@/store/cart-context';
import { toast } from 'sonner';
import Image from 'next/image';
import {
  MEAL_PLACEHOLDER_IMAGE,
  resolveImageSrc,
} from '@/lib/image-placeholders';

interface MenuItemCardProps {
  item: MenuItem;
  restaurant: Restaurant;
}

export function MenuItemCard({ item, restaurant }: MenuItemCardProps) {
  const { addItem } = useCart();
  const [imageSrc, setImageSrc] = useState(
    resolveImageSrc(item.image, MEAL_PLACEHOLDER_IMAGE),
  );
  const discountValue = Number(item.discount ?? 0);
  const hasDiscount = discountValue > 0;

  const discountedPrice = hasDiscount
    ? item.discountType === 'PERCENTAGE'
      ? Math.max(0, item.price - (item.price * discountValue) / 100)
      : Math.max(0, item.price - discountValue)
    : item.price;

  const discountLabel = hasDiscount
    ? item.discountType === 'PERCENTAGE'
      ? `-${discountValue}%`
      : `-$${discountValue.toFixed(2)}`
    : '';

  const handleAdd = () => {
    addItem(item, restaurant.id, restaurant.name, restaurant.deliveryFee);
    toast.success(`${item.name} added to cart`, { duration: 2000 });
  };

  return (
    <div className="flex gap-4 rounded-xl border bg-card p-4 hover:shadow-sm transition-shadow">
      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5 mb-1">
          {item.isVeg ? (
            <Leaf className="h-3.5 w-3.5 text-green-500 shrink-0" />
          ) : (
            <div className="h-3.5 w-3.5 rounded-sm border-2 border-red-500 flex items-center justify-center shrink-0">
              <div className="h-1.5 w-1.5 rounded-full bg-red-500" />
            </div>
          )}
          {hasDiscount && (
            <Badge className="text-[10px] px-1.5 py-0 h-4 bg-emerald-500 text-white gap-0.5 rounded-sm">
              {discountLabel}
            </Badge>
          )}
          {item.isBestSeller && (
            <Badge className="text-[10px] px-1.5 py-0 h-4 bg-orange-500 text-white gap-0.5 rounded-sm">
              <Flame className="h-2.5 w-2.5" />
              Best Seller
            </Badge>
          )}
          {item.isPopular && !item.isBestSeller && (
            <Badge
              variant="secondary"
              className="text-[10px] px-1.5 py-0 h-4 rounded-sm"
            >
              Popular
            </Badge>
          )}
        </div>

        <h3 className="text-sm font-semibold text-foreground leading-tight">
          {item.name}
        </h3>
        <p className="text-xs text-muted-foreground mt-1 line-clamp-2 leading-relaxed">
          {item.description}
        </p>

        <div className="mt-3 flex items-center gap-3">
          {hasDiscount ? (
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground line-through">
                ${Number(item.price).toFixed(2)}
              </span>
              <span className="text-sm font-bold text-foreground">
                ${discountedPrice.toFixed(2)}
              </span>
            </div>
          ) : (
            <span className="text-sm font-bold text-foreground">
              ${Number(item.price).toFixed(2)}
            </span>
          )}
          {item.calories && (
            <span className="text-xs text-muted-foreground">
              {item.calories} cal
            </span>
          )}
          <span className="text-xs text-muted-foreground ml-auto">
            ⏱ {item.preparationTime}
          </span>
        </div>
      </div>

      {/* Image + Add */}
      <div className="relative shrink-0">
        <div className="h-24 w-24 rounded-xl overflow-hidden bg-muted">
          <Image
            width={96}
            height={96}
            src={imageSrc}
            alt={item.name}
            className="h-full w-full object-cover"
            loading="lazy"
            onError={() => setImageSrc(MEAL_PLACEHOLDER_IMAGE)}
          />
        </div>
        <Button
          size="icon"
          className="absolute -bottom-2 -right-2 h-7 w-7 rounded-full bg-primary hover:bg-primary/90 text-white shadow-md"
          onClick={handleAdd}
          aria-label={`Add ${item.name} to cart`}
        >
          <Plus className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );
}
