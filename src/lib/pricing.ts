import type { MenuItem } from '@/types';

type DiscountableItem = Pick<MenuItem, 'price' | 'discount' | 'discountType'>;

export function getDiscountedItemPrice(item: DiscountableItem): number {
  const basePrice = Number(item.price);
  const discountValue = Number(item.discount ?? 0);

  if (!Number.isFinite(basePrice) || basePrice <= 0) {
    return 0;
  }

  if (!Number.isFinite(discountValue) || discountValue <= 0) {
    return basePrice;
  }

  if (item.discountType === 'PERCENTAGE') {
    return Math.max(0, basePrice - (basePrice * discountValue) / 100);
  }

  if (item.discountType === 'FIXED') {
    return Math.max(0, basePrice - discountValue);
  }

  return basePrice;
}

export function getItemDiscountAmount(item: DiscountableItem): number {
  const basePrice = Number(item.price);
  if (!Number.isFinite(basePrice) || basePrice <= 0) {
    return 0;
  }

  return Math.max(0, basePrice - getDiscountedItemPrice(item));
}

export function getCartPriceBreakdown(
  items: Array<{ menuItem: DiscountableItem; quantity: number }>,
): {
  originalSubtotal: number;
  subtotal: number;
  discountTotal: number;
} {
  const originalSubtotal = items.reduce(
    (sum, item) => sum + Number(item.menuItem.price) * item.quantity,
    0,
  );

  const subtotal = items.reduce(
    (sum, item) => sum + getDiscountedItemPrice(item.menuItem) * item.quantity,
    0,
  );

  return {
    originalSubtotal,
    subtotal,
    discountTotal: Math.max(0, originalSubtotal - subtotal),
  };
}
