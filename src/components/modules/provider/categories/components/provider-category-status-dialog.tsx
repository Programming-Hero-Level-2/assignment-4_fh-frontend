'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { LoadingButton } from '@/components/shared/LoadingButton';
import { cn } from '@/lib/utils';
import type { ProviderCategory } from '../lib/types';

type ProviderCategoryStatusDialogProps = {
  open: boolean;
  category: ProviderCategory | null;
  onClose: () => void;
  onConfirm: () => Promise<void>;
};

export function ProviderCategoryStatusDialog({
  open,
  category,
  onClose,
  onConfirm,
}: ProviderCategoryStatusDialogProps) {
  const [loading, setLoading] = useState(false);
  const willBeActive = !category?.isActive;

  async function handleConfirm() {
    setLoading(true);
    try {
      await onConfirm();
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) {
          onClose();
        }
      }}
    >
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>
            {willBeActive ? 'Activate Category' : 'Deactivate Category'}
          </DialogTitle>
        </DialogHeader>
        <p className="text-sm text-muted-foreground">
          {willBeActive ? (
            <>
              Are you sure you want to{' '}
              <span className="font-semibold text-emerald-600">activate</span>{' '}
              <span className="font-semibold text-foreground">
                {category?.name}
              </span>
              ? It will become visible on your menu.
            </>
          ) : (
            <>
              Are you sure you want to{' '}
              <span className="font-semibold text-rose-500">deactivate</span>{' '}
              <span className="font-semibold text-foreground">
                {category?.name}
              </span>
              ? It will be hidden from your menu.
            </>
          )}
        </p>
        <DialogFooter>
          <Button variant="outline" className="rounded-xl" onClick={onClose}>
            Cancel
          </Button>
          <LoadingButton
            loading={loading}
            loadingText="Updating..."
            onClick={handleConfirm}
            className={cn(
              'rounded-xl text-white',
              willBeActive
                ? 'bg-emerald-600 hover:bg-emerald-700'
                : 'bg-rose-500 hover:bg-rose-600',
            )}
          >
            {willBeActive ? 'Activate' : 'Deactivate'}
          </LoadingButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
