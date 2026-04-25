'use client';

import { useCallback, useState } from 'react';
import { Loader2, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { AppModal } from '@/components/shared/AppModal';
import { Button } from '@/components/ui/button';
import { deleteMeal } from '@/services/meal';

type ProviderMealDeleteDialogProps = {
  open: boolean;
  mealId: string | null;
  mealName: string;
  onClose: () => void;
  onDeleted?: () => void;
};

export function ProviderMealDeleteDialog({
  open,
  mealId,
  mealName,
  onClose,
  onDeleted,
}: ProviderMealDeleteDialogProps) {
  const [isDeleting, setIsDeleting] = useState(false);

  const handleClose = useCallback(() => {
    if (isDeleting) {
      return;
    }

    onClose();
  }, [isDeleting, onClose]);

  const handleDelete = useCallback(async () => {
    if (!mealId) {
      return;
    }

    try {
      setIsDeleting(true);
      await deleteMeal(mealId);
      toast.success('Meal deleted successfully');
      onDeleted?.();
      onClose();
    } catch (error) {
      console.error(error);
      toast.error(
        error instanceof Error ? error.message : 'Failed to delete meal',
      );
    } finally {
      setIsDeleting(false);
    }
  }, [mealId, onClose, onDeleted]);

  return (
    <AppModal
      open={open}
      onClose={handleClose}
      className="max-w-sm"
      title={
        <span className="flex items-center gap-2 text-destructive">
          <Trash2 className="h-4 w-4" />
          Delete Meal
        </span>
      }
      description={
        <span>
          Are you sure you want to delete <strong>{mealName}</strong>? This
          action cannot be undone.
        </span>
      }
      footer={
        <>
          <Button
            variant="outline"
            onClick={handleClose}
            disabled={isDeleting}
            className="rounded-lg"
          >
            Cancel
          </Button>
          <Button
            onClick={handleDelete}
            disabled={isDeleting || !mealId}
            className="gap-1.5 rounded-lg bg-destructive text-white hover:bg-destructive/90"
          >
            {isDeleting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Trash2 className="h-4 w-4" />
            )}
            {isDeleting ? 'Deleting...' : 'Delete'}
          </Button>
        </>
      }
    />
  );
}

ProviderMealDeleteDialog.displayName = 'ProviderMealDeleteDialog';
