'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';
import { toast } from 'sonner';

import { Container } from '@/components/shared/Container';
import { AppModal } from '@/components/shared/AppModal';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useCart } from '@/store/cart-context';
import { getDiscountedItemPrice } from '@/lib/pricing';
import type { Address } from '@/types/address';
import type {
  CheckoutPageClientProps,
  CheckoutSummaryItem,
} from '@/types/order';
import { checkoutAction } from '@/services/checkout.service';
import { getCurrentUser } from '@/services/auth';
import CheckoutEmptyState from './checkout/CheckoutEmptyState';
import CheckoutAddressSection from './checkout/CheckoutAddressSection';
import CheckoutPaymentMethod from './checkout/CheckoutPaymentMethod';
import CheckoutSummaryCard from './checkout/CheckoutSummaryCard';

const formatAddressLabel = (address: Address) => {
  return [address.addressLine, address.area, address.city]
    .filter(Boolean)
    .join(', ');
};

const isAuthenticationError = (error: unknown): boolean => {
  const message = error instanceof Error ? error.message : '';
  return /unauthorized|no token|not authenticated|invalid token|session expired/i.test(
    message,
  );
};

export default function CheckoutPageClient({
  initialPrimaryAddress,
}: CheckoutPageClientProps) {
  const router = useRouter();
  const { cart, totalItems, clearCart, discountTotal, originalSubtotal } =
    useCart();

  const [tempAddress, setTempAddress] = useState<Address | null>(null);
  const [primaryAddressNote, setPrimaryAddressNote] = useState(
    initialPrimaryAddress?.note ?? '',
  );
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [isSubmittingCheckout, setIsSubmittingCheckout] = useState(false);
  const [isLoginRequired, setIsLoginRequired] = useState(false);

  const deliveryFee = cart.restaurantId ? cart.deliveryFee : 0;
  const total = originalSubtotal - discountTotal + deliveryFee;

  const selectedAddress = useMemo(
    () => tempAddress ?? initialPrimaryAddress,
    [tempAddress, initialPrimaryAddress],
  );
  const checkoutNote = useMemo(() => {
    if (tempAddress) {
      return tempAddress.note ?? undefined;
    }

    const note = primaryAddressNote.trim();
    return note.length > 0 ? note : undefined;
  }, [tempAddress, primaryAddressNote]);
  const summaryItems = useMemo<CheckoutSummaryItem[]>(() => {
    return cart.items.map(({ menuItem, quantity }) => ({
      id: menuItem.id,
      name: menuItem.name,
      quantity,
      lineTotal: getDiscountedItemPrice(menuItem) * quantity,
    }));
  }, [cart.items]);

  async function handleCheckout() {
    if (!cart.restaurantId || cart.items.length === 0) return;

    if (!selectedAddress) {
      setCheckoutError(
        'No primary address found. Go to profile or add a temporary address.',
      );
      return;
    }

    if (!selectedAddress.phone.trim()) {
      setCheckoutError('Address phone is required. Add a temporary address.');
      return;
    }

    if (!selectedAddress.email?.trim()) {
      setCheckoutError('Address email is required. Add a temporary address.');
      return;
    }

    setIsSubmittingCheckout(true);
    setCheckoutError(null);

    try {
      const currentUser = await getCurrentUser();

      if (!currentUser) {
        setIsLoginRequired(true);
        return;
      }

      const response = await checkoutAction({
        restaurantId: cart.restaurantId,
        items: cart.items.map(({ menuItem, quantity }) => ({
          mealId: menuItem.id,
          quantity,
        })),
        customerName: selectedAddress.fullName,
        email: selectedAddress.email,
        deliveryAddress: formatAddressLabel(selectedAddress),
        phone: selectedAddress.phone,
        note: checkoutNote,
        paymentMethod: 'COD',
      });

      clearCart();
      toast.success(response.message ?? 'Order placed successfully');
      router.push(
        `/orders?orderId=${encodeURIComponent(response.data.order.id)}`,
      );
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Checkout failed';

      if (isAuthenticationError(error)) {
        setIsLoginRequired(true);
        setCheckoutError(null);
        return;
      }

      setCheckoutError(message);
      toast.error(message);
    } finally {
      setIsSubmittingCheckout(false);
    }
  }

  if (cart.items.length === 0) {
    return <CheckoutEmptyState />;
  }

  return (
    <Container className="py-8 max-w-5xl">
      <Button
        variant="ghost"
        size="sm"
        className="mb-6 gap-1 text-muted-foreground"
        asChild
      >
        <Link href="/">
          <ChevronLeft className="h-4 w-4" /> Back
        </Link>
      </Button>

      <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Checkout</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Review your order and delivery address
          </p>
        </div>
        <Badge
          variant="outline"
          className="w-fit border-primary/20 text-primary"
        >
          {totalItems} item{totalItems !== 1 ? 's' : ''}
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        <div className="lg:col-span-3 space-y-6">
          <CheckoutAddressSection
            primaryAddressExists={!!initialPrimaryAddress}
            selectedAddress={selectedAddress}
            tempAddress={tempAddress}
            primaryAddressNote={primaryAddressNote}
            onPrimaryAddressNoteChange={setPrimaryAddressNote}
            onSetTempAddress={setTempAddress}
            onClearTempAddress={() => setTempAddress(null)}
            onClearCheckoutError={() => setCheckoutError(null)}
            onLoginRequired={() => setIsLoginRequired(true)}
          />

          <CheckoutPaymentMethod />
        </div>

        <div className="lg:col-span-2">
          <CheckoutSummaryCard
            restaurantName={cart.restaurantName ?? undefined}
            totalItems={totalItems}
            originalSubtotal={originalSubtotal}
            discountTotal={discountTotal}
            deliveryFee={deliveryFee}
            total={total}
            items={summaryItems}
            checkoutError={checkoutError}
            isSubmittingCheckout={isSubmittingCheckout}
            canCheckout={!!selectedAddress}
            onCheckout={handleCheckout}
          />
        </div>
      </div>

      <AppModal
        open={isLoginRequired}
        onClose={() => setIsLoginRequired(false)}
        title="Login required"
        description="Please log in first to place your order."
        footer={
          <>
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsLoginRequired(false)}
            >
              Cancel
            </Button>
            <Button asChild>
              <Link href="/auth/login">Login</Link>
            </Button>
          </>
        }
      />
    </Container>
  );
}
