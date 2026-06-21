import Link from 'next/link';
import { ShoppingBag } from 'lucide-react';

import { Container } from '@/components/shared/Container';
import { Button } from '@/components/ui/button';

export default function CheckoutEmptyState() {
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
