'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Container } from '@/components/shared/Container';
import { useCart } from '@/store/cart-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import {
  FormWrapper,
  TextInputField,
  TextareaField,
} from '@/components/shared/form';
import {
  MapPin,
  ChevronLeft,
  Banknote,
  CheckCircle2,
  ShoppingBag,
} from 'lucide-react';
import Link from 'next/link';
import { getDiscountedItemPrice } from '@/lib/pricing';

type Step = 'form' | 'success';

type CheckoutForm = {
  name: string;
  phone: string;
  address: string;
  city: string;
  notes: string;
};

export default function CheckoutPage() {
  const {
    cart,
    subtotal,
    totalItems,
    clearCart,
    discountTotal,
    originalSubtotal,
  } = useCart();
  const [step, setStep] = useState<Step>('form');
  const [orderInfo, setOrderInfo] = useState<CheckoutForm | null>(null);
  const [orderId, setOrderId] = useState('');

  const checkoutForm = useForm<CheckoutForm>({
    defaultValues: {
      name: 'Alice Johnson',
      phone: '+1-555-0101',
      address: '42 User Lane, Apt 3B',
      city: 'New York',
      notes: '',
    },
  });
  const {
    formState: { isSubmitting },
  } = checkoutForm;

  const deliveryFee = cart.restaurantId ? 1.99 : 0;
  const total = originalSubtotal - discountTotal + deliveryFee;

  async function handlePlaceOrder(data: CheckoutForm) {
    await new Promise((r) => setTimeout(r, 1500));
    setOrderInfo(data);
    setOrderId('ORD-' + Date.now().toString().slice(-6));
    clearCart();
    setStep('success');
  }

  if (cart.items.length === 0 && step !== 'success') {
    return (
      <Container className="py-24 text-center">
        <div className="flex flex-col items-center gap-4">
          <ShoppingBag className="h-16 w-16 text-muted-foreground" />
          <h2 className="text-xl font-bold">Your cart is empty</h2>
          <p className="text-muted-foreground">
            Add items from a restaurant to checkout
          </p>
          <Button
            asChild
            className="bg-primary hover:bg-primary/90 text-white mt-2"
          >
            <Link href="/">Browse Restaurants</Link>
          </Button>
        </div>
      </Container>
    );
  }

  if (step === 'success') {
    return (
      <Container className="py-24 max-w-lg">
        <div className="flex flex-col items-center gap-6 text-center rounded-2xl border bg-card p-10 shadow-sm">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-green-50 dark:bg-green-950/40">
            <CheckCircle2 className="h-10 w-10 text-green-500" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-foreground">
              Order Placed!
            </h1>
            <p className="text-muted-foreground mt-2">
              Your order has been successfully placed. Estimated delivery:{' '}
              <span className="font-semibold text-foreground">30-45 min</span>
            </p>
          </div>
          <div className="w-full rounded-xl bg-muted/50 p-4 text-sm text-left space-y-1.5">
            <p className="font-semibold text-xs uppercase tracking-wide text-muted-foreground mb-2">
              Order Details
            </p>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Order ID</span>
              <span className="font-medium">{orderId}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Payment</span>
              <span className="font-medium">Cash on Delivery</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Address</span>
              <span className="font-medium max-w-45 text-right">
                {orderInfo?.address}, {orderInfo?.city}
              </span>
            </div>
          </div>
          <div className="flex gap-3 w-full">
            <Button variant="outline" className="flex-1" asChild>
              <Link href="/orders">Track Order</Link>
            </Button>
            <Button
              className="flex-1 bg-primary hover:bg-primary/90 text-white"
              asChild
            >
              <Link href="/">Back to Home</Link>
            </Button>
          </div>
        </div>
      </Container>
    );
  }

  return (
    <Container className="py-8 max-w-5xl">
      {/* Back */}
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

      <h1 className="text-2xl font-bold mb-8">Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* ── Form ───────────────────────── */}
        <div className="lg:col-span-3 space-y-6">
          {/* Delivery Info */}
          <div className="rounded-2xl border bg-card p-6 space-y-4">
            <h2 className="text-base font-semibold flex items-center gap-2">
              <MapPin className="h-4 w-4 text-primary" /> Delivery Information
            </h2>
            <FormWrapper
              form={checkoutForm}
              onSubmit={handlePlaceOrder}
              id="checkout-form"
              className="grid grid-cols-2 gap-4"
            >
              <TextInputField
                control={checkoutForm.control}
                name="name"
                label="Full Name *"
                placeholder="Your name"
                inputClassName="h-10 rounded-lg"
                rules={{ required: 'Name is required' }}
              />
              <TextInputField
                control={checkoutForm.control}
                name="phone"
                label="Phone *"
                placeholder="+1 (555) 000-0000"
                inputClassName="h-10 rounded-lg"
                rules={{ required: 'Phone is required' }}
              />
              <TextInputField
                control={checkoutForm.control}
                name="address"
                label="Street Address *"
                placeholder="123 Main St, Apt 4B"
                inputClassName="h-10 rounded-lg"
                className="col-span-2"
                rules={{ required: 'Address is required' }}
              />
              <TextInputField
                control={checkoutForm.control}
                name="city"
                label="City *"
                placeholder="New York"
                inputClassName="h-10 rounded-lg"
                rules={{ required: 'City is required' }}
              />
              <div className="space-y-1.5">
                <Label className="text-xs font-medium">Delivery Time</Label>
                <Input
                  value="ASAP (30-45 min)"
                  readOnly
                  className="h-10 rounded-lg bg-muted cursor-not-allowed"
                />
              </div>
              <TextareaField
                control={checkoutForm.control}
                name="notes"
                label="Special Instructions"
                placeholder="Add notes for the restaurant or delivery driver..."
                rows={3}
                textareaClassName="rounded-lg resize-none"
                className="col-span-2"
              />
            </FormWrapper>
          </div>

          {/* Payment Method */}
          <div className="rounded-2xl border bg-card p-6">
            <h2 className="text-base font-semibold flex items-center gap-2 mb-4">
              <Banknote className="h-4 w-4 text-primary" /> Payment Method
            </h2>
            <div className="flex items-center gap-3 rounded-xl border-2 border-primary bg-primary/5 p-4">
              <div className="flex h-5 w-5 items-center justify-center rounded-full bg-primary">
                <div className="h-2 w-2 rounded-full bg-white" />
              </div>
              <div>
                <p className="text-sm font-semibold">Cash on Delivery (COD)</p>
                <p className="text-xs text-muted-foreground">
                  Pay when your order arrives
                </p>
              </div>
              <Badge className="ml-auto bg-green-500 text-white text-xs">
                Available
              </Badge>
            </div>
          </div>
        </div>

        {/* ── Order Summary ───────────────────────── */}
        <div className="lg:col-span-2">
          <div className="sticky top-24 rounded-2xl border bg-card shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b bg-muted/50">
              <h2 className="text-sm font-semibold">Order Summary</h2>
              {cart.restaurantName && (
                <p className="text-xs text-muted-foreground mt-0.5">
                  from{' '}
                  <span className="font-medium text-foreground">
                    {cart.restaurantName}
                  </span>
                </p>
              )}
            </div>

            {/* Items */}
            <div className="p-4 space-y-2.5 max-h-64 overflow-y-auto">
              {cart.items.map(({ menuItem, quantity }) => (
                <div
                  key={menuItem.id}
                  className="flex items-center gap-3 text-sm"
                >
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary text-xs font-bold">
                    {quantity}
                  </span>
                  <span className="flex-1 text-foreground truncate">
                    {menuItem.name}
                  </span>
                  <span className="text-muted-foreground shrink-0">
                    ${(getDiscountedItemPrice(menuItem) * quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>

            <Separator />

            {/* Totals */}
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

            {/* CTA */}
            <div className="p-4 pt-0">
              <Button
                type="submit"
                form="checkout-form"
                className="w-full h-11 bg-primary hover:bg-primary/90 text-white rounded-xl font-semibold"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <span className="flex items-center gap-2">
                    <span className="h-4 w-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                    Placing Order...
                  </span>
                ) : (
                  `Place Order · $${total.toFixed(2)}`
                )}
              </Button>
              <p className="text-xs text-muted-foreground text-center mt-3">
                By placing this order, you agree to our{' '}
                <Link href="#" className="text-primary hover:underline">
                  Terms of Service
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </Container>
  );
}
