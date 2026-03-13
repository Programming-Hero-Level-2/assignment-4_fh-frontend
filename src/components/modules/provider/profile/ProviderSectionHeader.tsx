'use client';

import { cn } from '@/lib/utils';
import { LucideIcon } from 'lucide-react';

interface ProviderSectionHeaderProps {
  title: string;
  description?: string;
  icon: LucideIcon;
  iconWrapperClassName?: string;
  iconClassName?: string;
  className?: string;
}

export function ProviderSectionHeader({
  title,
  description,
  icon: Icon,
  iconWrapperClassName,
  iconClassName,
  className,
}: ProviderSectionHeaderProps) {
  return (
    <div className={cn('flex items-center gap-2', className)}>
      <div
        className={cn(
          'flex h-8 w-8 items-center justify-center rounded-xl bg-primary/10',
          iconWrapperClassName,
        )}
      >
        <Icon className={cn('h-4 w-4 text-primary', iconClassName)} />
      </div>

      <div>
        <h2 className="font-semibold text-foreground">{title}</h2>
        {description && (
          <p className="text-xs text-muted-foreground">{description}</p>
        )}
      </div>
    </div>
  );
}

ProviderSectionHeader.displayName = 'ProviderSectionHeader';
