'use client';

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Minus, Plus, Trash2, ShoppingBag } from 'lucide-react';
import { useCart } from '@/store/cart-context';
import Link from 'next/link';
import { ClearCartModal } from '@/components/customer/ClearCartModal';
import {
  MEAL_PLACEHOLDER_IMAGE,
  resolveImageSrc,
} from '@/lib/image-placeholders';
import { getDiscountedItemPrice } from '@/lib/pricing';

export function CartDrawer() {
  const {
    cart,
    isOpen,
    toggleCart,
    updateQuantity,
    removeItem,
    subtotal,
    totalItems,
    discountTotal,
    originalSubtotal,
  } = useCart();

  const deliveryFee = subtotal > 0 ? cart.deliveryFee : 0;
  const total = originalSubtotal - discountTotal + deliveryFee;

  return (
    <>
      <Sheet open={isOpen} onOpenChange={(open) => toggleCart(open)}>
        <SheetContent
          className="flex flex-col w-full sm:max-w-md p-0"
          side="right"
        >
          {/* Header */}
          <SheetHeader className="px-5 py-4 border-b shrink-0">
            <SheetTitle className="flex items-center gap-2 text-base">
              <ShoppingBag className="h-4 w-4 text-primary" />
              Your Cart
              {totalItems > 0 && (
                <Badge className="bg-primary text-white text-xs">
                  {totalItems}
                </Badge>
              )}
            </SheetTitle>
            {cart.restaurantName && (
              <p className="text-xs text-muted-foreground mt-0.5">
                from{' '}
                <span className="font-medium text-foreground">
                  {cart.restaurantName}
                </span>
              </p>
            )}
          </SheetHeader>

          {/* Empty State */}
          {cart.items.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-muted">
                <ShoppingBag className="h-8 w-8 text-muted-foreground" />
              </div>
              <div>
                <p className="font-semibold text-foreground">
                  Your cart is empty
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  Add items from a restaurant to get started
                </p>
              </div>
              <Button
                className="bg-primary hover:bg-primary/90 text-white"
                onClick={() => toggleCart(false)}
                asChild
              >
                <Link href="/">Browse Restaurants</Link>
              </Button>
            </div>
          ) : (
            <>
              {/* Cart Items */}
              <ScrollArea className="flex-1 h-80 px-5 py-3">
                <div className="space-y-3">
                  {cart.items.map(({ menuItem, quantity }) => (
                    <div
                      key={menuItem.id}
                      className="flex items-start gap-3 rounded-xl border p-3 bg-card"
                    >
                      {/* Image */}
                      <div
                        className="h-14 w-14 shrink-0 rounded-lg bg-cover bg-center"
                        style={{
                          backgroundImage: `url(${resolveImageSrc(menuItem.image, MEAL_PLACEHOLDER_IMAGE)})`,
                        }}
                      />
                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium leading-tight truncate">
                          {menuItem.name}
                        </p>
                        <p className="text-xs text-primary font-semibold mt-0.5">
                          $
                          {(
                            getDiscountedItemPrice(menuItem) * quantity
                          ).toFixed(2)}
                        </p>
                        {/* Quantity Controls */}
                        <div className="flex items-center gap-2 mt-2">
                          <div className="flex items-center rounded-lg border overflow-hidden">
                            <button
                              className="flex h-6 w-6 items-center justify-center text-muted-foreground hover:bg-muted transition-colors"
                              onClick={() =>
                                updateQuantity(menuItem.id, quantity - 1)
                              }
                              aria-label="Decrease quantity"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="px-2 text-xs font-semibold min-w-6 text-center">
                              {quantity}
                            </span>
                            <button
                              className="flex h-6 w-6 items-center justify-center text-muted-foreground hover:bg-muted transition-colors"
                              onClick={() =>
                                updateQuantity(menuItem.id, quantity + 1)
                              }
                              aria-label="Increase quantity"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>
                          <button
                            className="ml-auto text-muted-foreground hover:text-destructive transition-colors p-1 rounded"
                            onClick={() => removeItem(menuItem.id)}
                            aria-label="Remove item"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>

              {/* Summary & CTA */}
              <div className="border-t px-5 py-4 space-y-3 shrink-0 bg-background">
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-muted-foreground">
                    <span>Subtotal</span>
                    <span>${originalSubtotal.toFixed(2)}</span>
                  </div>
                  {discountTotal > 0 && (
                    <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                      <span>Discount</span>
                      <span>-${discountTotal.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-muted-foreground">
                    <span>Delivery fee</span>
                    <span>
                      {deliveryFee === 0
                        ? 'Free'
                        : `$${deliveryFee.toFixed(2)}`}
                    </span>
                  </div>
                  <Separator className="my-2" />
                  <div className="flex justify-between font-semibold text-base">
                    <span>Total</span>
                    <span className="text-primary">${total.toFixed(2)}</span>
                  </div>
                </div>
                <Button
                  className="w-full bg-primary hover:bg-primary/90 text-white h-11 rounded-xl font-semibold"
                  asChild
                  onClick={() => toggleCart(false)}
                >
                  <Link href="/checkout">Proceed to Checkout</Link>
                </Button>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

      {/* Clear cart confirmation modal */}
      <ClearCartModal />
    </>
  );
}
