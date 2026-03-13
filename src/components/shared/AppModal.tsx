import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import type { ReactNode } from 'react';

interface AppModalProps {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  /** Extra classes applied to DialogContent */
  className?: string;
}

/**
 * Reusable modal built on shadcn/ui Dialog.
 *
 * Usage:
 * ```tsx
 * <AppModal
 *   open={open}
 *   onClose={() => setOpen(false)}
 *   title="My Title"
 *   description="Optional subtitle"
 *   footer={<Button onClick={() => setOpen(false)}>Close</Button>}
 * >
 *   <p>Modal body content here</p>
 * </AppModal>
 * ```
 */
export function AppModal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  className,
}: AppModalProps) {
  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className={cn('max-h-[90vh] overflow-y-auto', className)}>
        <DialogHeader>
          <DialogTitle asChild={typeof title !== 'string'}>
            {typeof title === 'string' ? title : <div>{title}</div>}
          </DialogTitle>
          {description && (
            <DialogDescription asChild={typeof description !== 'string'}>
              {typeof description === 'string' ? (
                description
              ) : (
                <div>{description}</div>
              )}
            </DialogDescription>
          )}
        </DialogHeader>

        {children && <div className="py-1">{children}</div>}

        {footer && <DialogFooter>{footer}</DialogFooter>}
      </DialogContent>
    </Dialog>
  );
}
