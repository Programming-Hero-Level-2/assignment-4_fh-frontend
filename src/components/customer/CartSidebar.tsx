'use client';

import { ShoppingBag, Minus, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useCart } from '@/store/cart-context';
import type { Restaurant } from '@/types';
import Link from 'next/link';
import {
  MEAL_PLACEHOLDER_IMAGE,
  resolveImageSrc,
} from '@/lib/image-placeholders';
import { getDiscountedItemPrice } from '@/lib/pricing';

interface CartSidebarProps {
  restaurant: Restaurant;
}

export function CartSidebar({ restaurant }: CartSidebarProps) {
  const {
    cart,
    updateQuantity,
    removeItem,
    subtotal,
    totalItems,
    discountTotal,
    originalSubtotal,
  } = useCart();

  const isCurrentRestaurant = cart.restaurantId === restaurant.id;
  const cartItems = isCurrentRestaurant ? cart.items : [];
  const deliveryFee = restaurant.deliveryFee;
  const total = originalSubtotal - discountTotal + deliveryFee;

  console.log('DISCOUNT TOTAL PRICE:>>', discountTotal);
  return (
    <div className="sticky top-24 rounded-2xl border bg-card shadow-sm overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 border-b bg-muted/50">
        <div className="flex items-center gap-2">
          <ShoppingBag className="h-4 w-4 text-primary" />
          <span className="text-sm font-semibold">Your Order</span>
          {totalItems > 0 && isCurrentRestaurant && (
            <span className="ml-auto text-xs bg-primary text-white rounded-full px-2 py-0.5 font-semibold">
              {totalItems}
            </span>
          )}
        </div>
      </div>

      {cartItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-10 px-4 text-center gap-3">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-muted">
            <ShoppingBag className="h-6 w-6 text-muted-foreground" />
          </div>
          <div>
            <p className="text-sm font-medium text-foreground">Cart is empty</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              Add items to get started
            </p>
          </div>
        </div>
      ) : (
        <>
          <ScrollArea className="max-h-80 overflow-y-scroll">
            <div className="p-3 space-y-2">
              {cartItems.map(({ menuItem, quantity }) => (
                <div
                  key={menuItem.id}
                  className="flex items-center gap-3 rounded-xl p-2.5 hover:bg-muted/50 transition-colors"
                >
                  <div
                    className="h-10 w-10 rounded-lg bg-cover bg-center shrink-0"
                    style={{
                      backgroundImage: `url(${resolveImageSrc(menuItem.image, MEAL_PLACEHOLDER_IMAGE)})`,
                    }}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium truncate">
                      {menuItem.name}
                    </p>
                    <p className="text-xs text-primary font-semibold">
                      $
                      {(getDiscountedItemPrice(menuItem) * quantity).toFixed(2)}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      className="flex h-5 w-5 cursor-pointer items-center justify-center rounded-md bg-muted hover:bg-muted/80 transition-colors"
                      onClick={() => updateQuantity(menuItem.id, quantity - 1)}
                      aria-label="Decrease"
                    >
                      {quantity === 1 ? (
                        <Trash2 className="h-3 w-3 text-destructive" />
                      ) : (
                        <Minus className="h-3  w-3" />
                      )}
                    </button>
                    <span className="text-xs font-semibold w-4 text-center">
                      {quantity}
                    </span>
                    <button
                      className="flex h-5 w-5 cursor-pointer items-center justify-center rounded-md bg-muted hover:bg-muted/80 transition-colors"
                      onClick={() => updateQuantity(menuItem.id, quantity + 1)}
                      aria-label="Increase"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>

          {/* Summary */}
          <div className="border-t p-4 space-y-2.5">
            <div className="space-y-1.5 text-xs text-muted-foreground">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="text-foreground">
                  ${originalSubtotal.toFixed(2)}
                </span>
              </div>
              {discountTotal > 0 && (
                <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                  <span>Discount</span>
                  <span>-${discountTotal.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Delivery</span>
                <span className="text-foreground">
                  {deliveryFee === 0 ? 'Free' : `$${deliveryFee.toFixed(2)}`}
                </span>
              </div>
              <Separator />
              <div className="flex justify-between text-sm font-bold text-foreground">
                <span>Total</span>
                <span className="text-primary">${total.toFixed(2)}</span>
              </div>
            </div>
            <Button
              className="w-full bg-primary hover:bg-primary/90 text-white rounded-xl font-semibold h-10"
              asChild
            >
              <Link href="/checkout">Checkout →</Link>
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
