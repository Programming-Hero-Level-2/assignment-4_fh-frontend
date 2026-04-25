'use client';

import { Loader2 } from 'lucide-react';
import { AppModal } from '@/components/shared/AppModal';
import { Button } from '@/components/ui/button';

type ProviderMealAvailabilityDialogProps = {
  open: boolean;
  mealName: string;
  nextValue: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isLoading?: boolean;
};

export function ProviderMealAvailabilityDialog({
  open,
  mealName,
  nextValue,
  onClose,
  onConfirm,
  isLoading = false,
}: ProviderMealAvailabilityDialogProps) {
  return (
    <AppModal
      open={open}
      onClose={onClose}
      className="max-w-sm"
      title="Confirm availability"
      description={
        <span>
          Are you sure you want to mark <strong>{mealName}</strong> as{' '}
          <strong>{nextValue ? 'Available' : 'Unavailable'}</strong>?
        </span>
      }
      footer={
        <>
          <Button
            variant="outline"
            onClick={onClose}
            disabled={isLoading}
            className="rounded-lg"
          >
            Cancel
          </Button>
          <Button
            onClick={onConfirm}
            disabled={isLoading}
            className="rounded-lg bg-primary text-white"
          >
            {isLoading ? (
              <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
            ) : null}
            {isLoading ? 'Updating...' : 'Confirm'}
          </Button>
        </>
      }
    />
  );
}

ProviderMealAvailabilityDialog.displayName = 'ProviderMealAvailabilityDialog';
