'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { LoadingButton } from '@/components/shared/LoadingButton';
import { Trash2 } from 'lucide-react';

interface DeleteModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  /** Display name of the item being deleted */
  itemName?: string | null;
  /** Label used in the title, e.g. "User", "Cuisine", "Restaurant" */
  itemType?: string;
}

export function DeleteModal({
  open,
  onClose,
  onConfirm,
  itemName,
  itemType = 'Item',
}: DeleteModalProps) {
  const [loading, setLoading] = useState(false);

  async function handleConfirm() {
    setLoading(true);
    await new Promise((r) => setTimeout(r, 600));
    setLoading(false);
    onConfirm();
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-destructive/10 flex items-center justify-center shrink-0">
              <Trash2 className="h-5 w-5 text-destructive" />
            </div>
            <DialogTitle>Delete {itemType}</DialogTitle>
          </div>
        </DialogHeader>
        <p className="text-sm text-muted-foreground">
          Are you sure you want to delete{' '}
          {itemName && (
            <span className="font-semibold text-foreground">
              &ldquo;{itemName}&rdquo;
            </span>
          )}
          {itemName ? '?' : `this ${itemType.toLowerCase()}?`} This action
          cannot be undone.
        </p>
        <DialogFooter>
          <Button variant="outline" className="rounded-xl" onClick={onClose}>
            Cancel
          </Button>
          <LoadingButton
            loading={loading}
            loadingText="Deleting…"
            onClick={handleConfirm}
            className="bg-destructive hover:bg-destructive/90 text-white rounded-xl gap-2"
          >
            <Trash2 className="h-4 w-4" />
            Delete
          </LoadingButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
