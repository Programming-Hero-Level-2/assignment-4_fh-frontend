/* eslint-disable @typescript-eslint/no-explicit-any */

export const buildUrlWithQuery = <T extends Record<string, any>>(
  baseUrl: string,
  query: T,
): string => {
  const queryString = Object.entries(query)
    .filter(([, value]) => value !== undefined && value !== null)
    .map(
      ([key, value]) =>
        `${encodeURIComponent(key)}=${encodeURIComponent(value)}`,
    )
    .join('&');
  return queryString ? `${baseUrl}?${queryString}` : baseUrl;
};

type RestaurantPathInput = {
  id: string;
  slug?: string | null;
  name?: string | null;
};

export const getRestaurantSlug = ({
  id,
  slug,
  name,
}: RestaurantPathInput): string => {
  const rawSlug = (slug ?? name ?? id).toString().trim().toLowerCase();

  const normalizedSlug = rawSlug
    .replace(/['`]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  return normalizedSlug || id;
};

export const buildRestaurantDetailsPath = (input: RestaurantPathInput) => {
  const normalizedSlug = getRestaurantSlug(input);
  return `/restaurants/${encodeURIComponent(input.id)}/${encodeURIComponent(normalizedSlug)}`;
};
