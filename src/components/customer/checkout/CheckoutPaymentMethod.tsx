import { Banknote } from 'lucide-react';

import { Badge } from '@/components/ui/badge';

export default function CheckoutPaymentMethod() {
  return (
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
  );
}
