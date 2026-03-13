'use client';

import { Badge } from '@/components/ui/badge';
import { Camera, ImageIcon } from 'lucide-react';
import Image from 'next/image';

interface ProviderRestaurantBannerProps {
  cover: string;
  logo: string;
  restaurantName: string;
  initials: string;
  isOpen: boolean;
  cuisineLabels: string[];
  tagLabels: string[];
  onOpenCoverModal: () => void;
  onOpenLogoModal: () => void;
}

export function ProviderRestaurantBanner({
  cover,
  logo,
  restaurantName,
  initials,
  isOpen,
  cuisineLabels,
  tagLabels,
  onOpenCoverModal,
  onOpenLogoModal,
}: ProviderRestaurantBannerProps) {
  return (
    <div
      className="relative h-40 bg-linear-to-br from-primary/15 via-primary/10 to-pink-100 dark:to-pink-950/30"
      style={
        cover
          ? {
              backgroundImage: `url(${cover})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }
          : undefined
      }
    >
      <div className="absolute inset-0 bg-black/30" />
      <button
        type="button"
        onClick={onOpenCoverModal}
        className="absolute cursor-pointer right-4 top-4 z-10 inline-flex items-center gap-2 rounded-full bg-black/55 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-black/70"
      >
        <ImageIcon className="h-3.5 w-3.5" />
        Change banner
      </button>

      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5">
        <div className="flex items-end gap-4">
          <div className="relative flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl border-2 border-background bg-primary text-lg font-black text-primary-foreground shadow-lg">
            {logo ? (
              <Image
                width={64}
                height={64}
                src={logo}
                alt={restaurantName}
                className="h-full w-full object-cover"
              />
            ) : (
              initials
            )}
            <button
              type="button"
              onClick={onOpenLogoModal}
              className="absolute bottom-1 right-1 inline-flex h-7 w-7 items-center justify-center rounded-full bg-black/65 text-white transition hover:bg-black/80"
              aria-label="Change logo"
            >
              <Camera className="h-3.5 w-3.5 cursor-pointer" />
            </button>
          </div>

          <div className="space-y-1 text-white">
            <h3 className="text-xl font-semibold leading-tight">
              {restaurantName}
            </h3>
            <div className="flex flex-wrap gap-2">
              {cuisineLabels.length > 0 ? (
                cuisineLabels.map((label) => (
                  <Badge
                    key={label}
                    className="border-white/30 bg-white/15 text-white"
                  >
                    {label}
                  </Badge>
                ))
              ) : (
                <Badge className="border-white/30 bg-white/15 text-white">
                  Add cuisines
                </Badge>
              )}

              {tagLabels.slice(0, 2).map((tag) => (
                <Badge
                  key={tag}
                  className="border-white/30 bg-black/20 text-white"
                >
                  {tag}
                </Badge>
              ))}
            </div>
          </div>
        </div>

        <Badge
          className={
            isOpen
              ? 'border-emerald-500/30 bg-emerald-500/15 text-emerald-100'
              : 'border-rose-500/30 bg-rose-500/15 text-rose-100'
          }
        >
          {isOpen ? 'Open now' : 'Closed'}
        </Badge>
      </div>
    </div>
  );
}

ProviderRestaurantBanner.displayName = 'ProviderRestaurantBanner';
