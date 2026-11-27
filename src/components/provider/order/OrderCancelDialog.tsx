'use client';

import { useCallback, useState } from 'react';
import { Loader2, XCircle } from 'lucide-react';
import { toast } from 'sonner';

import { AppModal } from '@/components/shared/AppModal';
import { Button } from '@/components/ui/button';
import { updateProviderOrderStatus } from '@/services/order';

import type { ProviderOrder } from './lib/order-utils';

type OrderCancelDialogProps = {
  order: ProviderOrder | null;
  open: boolean;
  onClose: () => void;
  onCancelled: () => void;
};

export function OrderCancelDialog({
  order,
  open,
  onClose,
  onCancelled,
}: OrderCancelDialogProps) {
  const [isCancelling, setIsCancelling] = useState(false);

  const handleClose = useCallback(() => {
    if (isCancelling) {
      return;
    }

    onClose();
  }, [isCancelling, onClose]);

  const handleCancelOrder = useCallback(async () => {
    if (!order) {
      return;
    }

    try {
      setIsCancelling(true);
      await updateProviderOrderStatus(
        order.id || order.orderNumber,
        'CANCELLED',
      );

      toast.success(`Order ${order.orderNumber} cancelled`);
      onCancelled();
      onClose();
    } catch (error) {
      console.error(error);
      toast.error(
        error instanceof Error ? error.message : 'Failed to cancel order',
      );
    } finally {
      setIsCancelling(false);
    }
  }, [order, onCancelled, onClose]);

  return (
    <AppModal
      open={open}
      onClose={handleClose}
      className="max-w-sm"
      title={
        <span className="flex items-center gap-2 text-destructive">
          <XCircle className="h-4 w-4" />
          Cancel Order
        </span>
      }
      description={
        order ? (
          <span>
            Are you sure you want to cancel order{' '}
            <strong>{order.orderNumber}</strong> for{' '}
            <strong>{order.customerName}</strong>? The order is marked as
            cancelled and cannot be moved forward from here.
          </span>
        ) : undefined
      }
      footer={
        <>
          <Button
            variant="outline"
            onClick={handleClose}
            disabled={isCancelling}
            className="rounded-lg"
          >
            Keep Order
          </Button>
          <Button
            onClick={handleCancelOrder}
            disabled={isCancelling || !order}
            className="gap-1.5 rounded-lg bg-destructive text-white hover:bg-destructive/90"
          >
            {isCancelling ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <XCircle className="h-4 w-4" />
            )}
            {isCancelling ? 'Cancelling...' : 'Cancel Order'}
          </Button>
        </>
      }
    />
  );
}

OrderCancelDialog.displayName = 'OrderCancelDialog';
