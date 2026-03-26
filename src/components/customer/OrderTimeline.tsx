import { CheckCircle2, Circle, XCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { OrderStatus } from '@/types';

const stages: { key: OrderStatus | 'base'; label: string; time?: string }[] = [
  { key: 'placed', label: 'Order Placed' },
  { key: 'preparing', label: 'Preparing' },
  { key: 'ready', label: 'Ready' },
  { key: 'delivered', label: 'Delivered' },
];

const statusOrder: OrderStatus[] = [
  'placed',
  'preparing',
  'ready',
  'delivered',
];

interface OrderTimelineProps {
  status: OrderStatus;
  className?: string;
}

export function OrderTimeline({ status, className }: OrderTimelineProps) {
  if (status === 'cancelled') {
    return (
      <div
        className={cn('flex items-center gap-2 text-destructive', className)}
      >
        <XCircle className="h-5 w-5" />
        <span className="text-sm font-medium">Order Cancelled</span>
      </div>
    );
  }

  const currentIndex = statusOrder.indexOf(status);

  return (
    <div className={cn('relative', className)}>
      <div className="flex items-center">
        {stages.map((stage, idx) => {
          const isCompleted = idx < currentIndex;
          const isCurrent = idx === currentIndex;

          return (
            <div key={stage.key} className="flex-1 flex flex-col items-center">
              {/* Connector line */}
              <div className="flex items-center w-full">
                {idx > 0 && (
                  <div
                    className={cn(
                      'flex-1 h-0.5 transition-colors',
                      isCompleted || isCurrent ? 'bg-primary' : 'bg-border',
                    )}
                  />
                )}
                {/* Node */}
                <div
                  className={cn(
                    'flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 transition-all',
                    isCompleted
                      ? 'border-primary bg-primary text-white'
                      : isCurrent
                        ? 'border-primary bg-background text-primary'
                        : 'border-border bg-background text-muted-foreground',
                  )}
                >
                  {isCompleted ? (
                    <CheckCircle2 className="h-4 w-4" />
                  ) : (
                    <Circle
                      className={cn(
                        'h-3.5 w-3.5',
                        isCurrent ? 'fill-primary' : 'fill-transparent',
                      )}
                    />
                  )}
                </div>
                {idx < stages.length - 1 && (
                  <div
                    className={cn(
                      'flex-1 h-0.5 transition-colors',
                      isCompleted ? 'bg-primary' : 'bg-border',
                    )}
                  />
                )}
              </div>

              {/* Label */}
              <span
                className={cn(
                  'mt-2 text-center text-[10px] leading-tight font-medium px-1',
                  isCurrent
                    ? 'text-primary'
                    : isCompleted
                      ? 'text-foreground'
                      : 'text-muted-foreground',
                )}
              >
                {stage.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
