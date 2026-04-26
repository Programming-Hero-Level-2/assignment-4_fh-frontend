export const RESTAURANT_PLACEHOLDER_IMAGE =
  '/images/restaurant-placeholder.svg';
export const MEAL_PLACEHOLDER_IMAGE = '/images/meal-placeholder.svg';

export function resolveImageSrc(
  src: string | null | undefined,
  fallback: string,
): string {
  if (typeof src !== 'string') {
    return fallback;
  }

  const normalized = src.trim();
  return normalized.length > 0 ? normalized : fallback;
}
