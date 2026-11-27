'use client';

import { useCallback } from 'react';
import { ArrowRight, Loader2 } from 'lucide-react';

import { AppModal } from '@/components/shared/AppModal';
import { Button } from '@/components/ui/button';

import {
  nextOrderStatus,
  statusLabels,
  type ProviderOrder,
} from './lib/order-utils';

type OrderStatusConfirmDialogProps = {
  order: ProviderOrder | null;
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isUpdating: boolean;
};

/**
 * Guards the forward status transition (`placed → preparing → ready →
 * delivered`) so a mis-click on the row button or the detail modal cannot move
 * an order on by accident.
 */
export function OrderStatusConfirmDialog({
  order,
  open,
  onClose,
  onConfirm,
  isUpdating,
}: OrderStatusConfirmDialogProps) {
  const handleClose = useCallback(() => {
    if (isUpdating) {
      return;
    }

    onClose();
  }, [isUpdating, onClose]);

  const next = order ? nextOrderStatus[order.status] : undefined;
  const confirmLabel = next ? `Mark ${statusLabels[next]}` : 'Confirm';

  return (
    <AppModal
      open={open}
      onClose={handleClose}
      className="max-w-sm"
      title={
        <span className="flex items-center gap-2">
          <ArrowRight className="h-4 w-4" />
          Change Order Status
        </span>
      }
      description={
        order && next ? (
          <span>
            Move order <strong>{order.orderNumber}</strong> for{' '}
            <strong>{order.customerName}</strong> from{' '}
            <strong>{statusLabels[order.status]}</strong> to{' '}
            <strong>{statusLabels[next]}</strong>?
          </span>
        ) : undefined
      }
      footer={
        <>
          <Button
            variant="outline"
            onClick={handleClose}
            disabled={isUpdating}
            className="rounded-lg"
          >
            Keep {order ? statusLabels[order.status] : 'as is'}
          </Button>
          <Button
            onClick={onConfirm}
            disabled={isUpdating || !order || !next}
            className="gap-1.5 rounded-lg"
          >
            {isUpdating ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <ArrowRight className="h-4 w-4" />
            )}
            {isUpdating ? 'Updating...' : confirmLabel}
          </Button>
        </>
      }
    />
  );
}

OrderStatusConfirmDialog.displayName = 'OrderStatusConfirmDialog';
