'use client';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useCart } from '@/store/cart-context';

export function ClearCartModal() {
  const { pendingItem, confirmClearAndAdd, cancelPending, cart } = useCart();

  const open = pendingItem !== null;

  return (
    <AlertDialog open={open} onOpenChange={(o) => !o && cancelPending()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Start a new cart?</AlertDialogTitle>
          <AlertDialogDescription>
            Your cart contains items from{' '}
            <span className="font-semibold text-foreground">
              {cart.restaurantName}
            </span>
            . Adding an item from{' '}
            <span className="font-semibold text-foreground">
              {pendingItem?.restaurantName}
            </span>{' '}
            will clear your current cart.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={cancelPending}>
            Keep Current
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={confirmClearAndAdd}
            className="bg-primary hover:bg-primary/90 text-white"
          >
            Start New Cart
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
