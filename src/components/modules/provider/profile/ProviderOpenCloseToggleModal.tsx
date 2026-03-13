'use client';

import { AppModal } from '@/components/shared/AppModal';
import { Button } from '@/components/ui/button';

interface ProviderOpenCloseToggleModalProps {
  open: boolean;
  pendingOpenState: boolean | null;
  onClose: () => void;
  onConfirm: () => void;
}

export function ProviderOpenCloseToggleModal({
  open,
  pendingOpenState,
  onClose,
  onConfirm,
}: ProviderOpenCloseToggleModalProps) {
  return (
    <AppModal
      open={open}
      onClose={onClose}
      title={pendingOpenState ? 'Open restaurant?' : 'Close restaurant?'}
      description={
        pendingOpenState
          ? 'Customers will immediately see your restaurant as available.'
          : 'Customers will not be able to place new orders until you reopen.'
      }
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant={pendingOpenState ? 'default' : 'destructive'}
            onClick={onConfirm}
          >
            {pendingOpenState ? 'Yes, open it' : 'Yes, close it'}
          </Button>
        </>
      }
    />
  );
}

ProviderOpenCloseToggleModal.displayName = 'ProviderOpenCloseToggleModal';
