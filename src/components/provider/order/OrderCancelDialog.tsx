'use client';

import { useCallback, useRef, useState } from 'react';
import { Loader2, XCircle } from 'lucide-react';
import { toast } from 'sonner';

import { AppModal } from '@/components/shared/AppModal';
import { Button } from '@/components/ui/button';
import { updateProviderOrderStatus } from '@/services/order';

import {
  STALE_ORDER_STATUS_CODES,
  type ProviderOrder,
} from './lib/order-utils';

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
  // Synchronous guard: two clicks in one tick would both pass a state check.
  const cancellingRef = useRef(false);

  const handleClose = useCallback(() => {
    if (isCancelling) {
      return;
    }

    onClose();
  }, [isCancelling, onClose]);

  const handleCancelOrder = useCallback(async () => {
    if (!order || cancellingRef.current) {
      return;
    }

    cancellingRef.current = true;

    try {
      setIsCancelling(true);
      const result = await updateProviderOrderStatus(
        order.id || order.orderNumber,
        'CANCELLED',
      );

      if (!result.success) {
        toast.error(result.message);

        // A 4xx means the order moved on elsewhere; resync instead of leaving
        // a dialog open against a row that no longer matches the server.
        if (STALE_ORDER_STATUS_CODES.includes(result.code)) {
          onCancelled();
          onClose();
        }

        return;
      }

      toast.success(`Order ${order.orderNumber} cancelled`);
      onCancelled();
      onClose();
    } catch (error) {
      console.error(error);
      toast.error(
        error instanceof Error ? error.message : 'Failed to cancel order',
      );
    } finally {
      cancellingRef.current = false;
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
