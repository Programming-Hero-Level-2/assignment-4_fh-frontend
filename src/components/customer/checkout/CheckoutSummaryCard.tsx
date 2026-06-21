import Link from 'next/link';
import { Loader2 } from 'lucide-react';

import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import type { CheckoutSummaryCardProps } from '@/types/order';

export default function CheckoutSummaryCard({
  restaurantName,
  totalItems,
  originalSubtotal,
  discountTotal,
  deliveryFee,
  total,
  items,
  checkoutError,
  isSubmittingCheckout,
  canCheckout,
  onCheckout,
}: CheckoutSummaryCardProps) {
  return (
    <div className="sticky top-24 rounded-2xl border bg-card shadow-sm overflow-hidden">
      <div className="px-5 py-4 border-b bg-muted/50">
        <h2 className="text-sm font-semibold">Order Summary</h2>
        {restaurantName && (
          <p className="text-xs text-muted-foreground mt-0.5">
            from{' '}
            <span className="font-medium text-foreground">
              {restaurantName}
            </span>
          </p>
        )}
      </div>

      <div className="p-4 space-y-2.5 max-h-64 overflow-y-auto">
        {items.map((item) => (
          <div key={item.id} className="flex items-center gap-3 text-sm">
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary text-xs font-bold">
              {item.quantity}
            </span>
            <span className="flex-1 text-foreground truncate">{item.name}</span>
            <span className="text-muted-foreground shrink-0">
              ${item.lineTotal.toFixed(2)}
            </span>
          </div>
        ))}
      </div>

      <Separator />

      <div className="p-4 space-y-2">
        <div className="flex justify-between text-sm text-muted-foreground">
          <span>Subtotal ({totalItems} items)</span>
          <span>${originalSubtotal.toFixed(2)}</span>
        </div>
        {discountTotal > 0 && (
          <div className="flex justify-between text-sm text-emerald-600 dark:text-emerald-400">
            <span>Discount</span>
            <span>-${discountTotal.toFixed(2)}</span>
          </div>
        )}
        <div className="flex justify-between text-sm text-muted-foreground">
          <span>Delivery fee</span>
          <span>
            {deliveryFee === 0 ? 'Free' : `$${deliveryFee.toFixed(2)}`}
          </span>
        </div>
        <div className="flex justify-between text-sm text-muted-foreground">
          <span>Taxes & fees</span>
          <span>$0.00</span>
        </div>
        <Separator />
        <div className="flex justify-between text-base font-bold">
          <span>Total</span>
          <span className="text-primary">${total.toFixed(2)}</span>
        </div>
      </div>

      <div className="p-4 pt-0 space-y-3">
        {checkoutError && (
          <p className="rounded-xl border border-destructive/20 bg-destructive/5 px-3 py-2 text-sm text-destructive">
            {checkoutError}
          </p>
        )}
        <Button
          type="button"
          onClick={onCheckout}
          disabled={isSubmittingCheckout || !canCheckout}
          className="w-full h-12 rounded-xl bg-primary hover:bg-primary/90 text-white font-semibold"
        >
          {isSubmittingCheckout ? (
            <span className="inline-flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" /> Placing Order...
            </span>
          ) : (
            `Place Order · $${total.toFixed(2)}`
          )}
        </Button>
        <p className="text-[11px] leading-relaxed text-muted-foreground text-center">
          By placing this order, you agree to our{' '}
          <Link href="#" className="underline underline-offset-2">
            terms and conditions
          </Link>
        </p>
      </div>
    </div>
  );
}
