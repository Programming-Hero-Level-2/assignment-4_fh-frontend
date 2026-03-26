'use client';

import { CategoryCarousel } from '@/components/customer/CategoryCarousel';
import { useCallback } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import type { Category } from '@/types';

function parseStringList(value: string | null) {
  if (!value) {
    return [];
  }

  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

interface HomeCategoriesSectionProps {
  categories: Category[];
}

export function HomeCategoriesSection({
  categories,
}: HomeCategoriesSectionProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const activeCuisineSlugs = parseStringList(searchParams.get('cuisines'));

  const handleCategorySelect = useCallback(
    (slug: string) => {
      const params = new URLSearchParams(searchParams.toString());
      const currentValues = parseStringList(params.get('cuisines'));
      const nextValues = currentValues.includes(slug)
        ? currentValues.filter((item) => item !== slug)
        : [...currentValues, slug];

      if (nextValues.length > 0) {
        params.set('cuisines', nextValues.join(','));
      } else {
        params.delete('cuisines');
      }

      params.delete('page');

      const queryString = params.toString();
      router.replace(queryString ? `${pathname}?${queryString}` : pathname, {
        scroll: false,
      });
    },
    [pathname, router, searchParams],
  );

  return (
    <section className="mb-10 border-b pb-10">
      <h2 className="mb-5 text-lg font-bold text-foreground">
        Browse Categories
      </h2>
      <CategoryCarousel
        categories={categories}
        activeSlugs={activeCuisineSlugs}
        onSelect={handleCategorySelect}
      />
    </section>
  );
}
