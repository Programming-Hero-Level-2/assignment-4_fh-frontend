'use client';

import Link from 'next/link';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';
import { cn } from '@/lib/utils';
import type { Category } from '@/types';
import Image from 'next/image';

interface CategoryCarouselProps {
  categories: Category[];
  activeSlug?: string | null;
  activeSlugs?: string[];
  onSelect?: (slug: string) => void;
}

export function CategoryCarousel({
  categories,
  activeSlug,
  activeSlugs,
  onSelect,
}: CategoryCarouselProps) {
  const items = categories as (Category & { id: string })[];

  return (
    <Carousel
      opts={{ align: 'start', loop: false, dragFree: true }}
      className="w-full"
    >
      <CarouselContent className="-ml-3">
        {items.map((cat) => {
          const isActive = activeSlugs
            ? activeSlugs.includes(cat.slug)
            : activeSlug === cat.slug;

          const inner = (
            <div
              className={cn(
                'flex flex-col items-center gap-2.5 rounded-2xl border transition-all duration-200 overflow-hidden group cursor-pointer',
                isActive
                  ? 'border-primary shadow-md ring-2 ring-primary/20'
                  : 'border-border hover:border-primary/50 hover:shadow-sm bg-card',
              )}
            >
              {/* Image */}
              <div className="relative w-full aspect-square overflow-hidden bg-muted">
                {cat.image ? (
                  <Image
                    width={300}
                    height={300}
                    src={cat.image}
                    alt={cat.name}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
                    loading="lazy"
                  />
                ) : (
                  <div className="h-full w-full flex items-center justify-center text-4xl bg-linear-to-br from-primary/10 to-pink-50 dark:to-pink-950/20">
                    {cat.icon}
                  </div>
                )}
                {/* Overlay gradient */}
                <div
                  className={cn(
                    'absolute inset-0 transition-opacity',
                    isActive
                      ? 'bg-primary/30'
                      : 'bg-black/0 group-hover:bg-black/10',
                  )}
                />
              </div>
              {/* Label */}
              <span
                className={cn(
                  'text-xs font-semibold pb-2.5 px-1 text-center whitespace-nowrap',
                  isActive ? 'text-primary' : 'text-foreground',
                )}
              >
                {cat.name}
              </span>
            </div>
          );

          if (onSelect) {
            return (
              <CarouselItem
                key={cat.id}
                className="pl-3 basis-1/4 sm:basis-1/5 md:basis-1/6 lg:basis-[12%]"
              >
                <button className="w-full" onClick={() => onSelect(cat.slug)}>
                  {inner}
                </button>
              </CarouselItem>
            );
          }

          return (
            <CarouselItem
              key={cat.id}
              className="pl-3 basis-1/4 sm:basis-1/5 md:basis-1/6 lg:basis-[12%]"
            >
              <Link href={`/category/${cat.slug}`} className="block">
                {inner}
              </Link>
            </CarouselItem>
          );
        })}
      </CarouselContent>
      <CarouselPrevious className="-left-4 hidden sm:flex" />
      <CarouselNext className="-right-4 hidden sm:flex" />
    </Carousel>
  );
}
