import { ProviderProfile } from '@/services/provider';
import type { Profile } from '@/types/profile';
import { RestaurantProfileFormInput, OwnerDetailsFormValues } from './profile.schemas';
import { SelectOption } from './profile.constants';

export const mapProfileToOwnerValues = (
  profile: Profile | null | undefined,
): OwnerDetailsFormValues => ({
  ownerName: profile?.name ?? '',
  ownerEmail: profile?.email ?? '',
  ownerPhone: profile?.phone ?? '',
});

export const normalizeCuisineIds = (provider: ProviderProfile): string[] => {
  if (Array.isArray(provider.cuisineIds)) {
    return provider.cuisineIds;
  }

  if (!Array.isArray(provider.cuisines)) {
    return [];
  }

  return provider.cuisines
    .map((cuisine) => {
      if (typeof cuisine === 'string') return cuisine;
      if (
        cuisine &&
        typeof cuisine === 'object' &&
        typeof cuisine.id === 'string'
      ) {
        return cuisine.id;
      }

      return null;
    })
    .filter((value): value is string => Boolean(value));
};

export const mapProviderToFormValues = (
  provider: ProviderProfile,
): RestaurantProfileFormInput => ({
  name: provider.name ?? '',
  businessEmail: provider.businessEmail ?? '',
  phone: provider.phone ?? '',
  bio: provider.bio ?? '',
  address: provider.address ?? '',
  logo: provider.logo ?? '',
  cover: provider.cover ?? '',
  openingHours: provider.openingHours ?? '',
  closingHours: provider.closingHours ?? '',
  isOpen: provider.isOpen ?? true,
  deliveryFee:
    provider.deliveryFee !== undefined ? String(provider.deliveryFee) : '',
  deliveryTime:
    provider.deliveryTime !== undefined ? String(provider.deliveryTime) : '30',
  minimumOrderAmount:
    provider.minimumOrderAmount !== undefined
      ? String(provider.minimumOrderAmount)
      : provider.minimumOrder !== undefined
        ? String(provider.minimumOrder)
        : '1',
  cuisineIds: normalizeCuisineIds(provider),
  tags: Array.isArray(provider.tags) ? provider.tags : [],
});

export const mapCuisineOptions = (
  cuisines: Array<{ id: string; name: string }>,
): SelectOption[] =>
  cuisines.map((cuisine) => ({
    label: cuisine.name,
    value: cuisine.id,
  }));

export const toSelectedLabels = (
  selectedValues: string[] | undefined,
  options: SelectOption[],
): string[] => {
  const selectedSet = new Set(selectedValues ?? []);
  return options
    .filter((option) => selectedSet.has(option.value))
    .map((option) => option.label);
};

export const getInitials = (value: string): string =>
  value
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

export const getRestaurantInitials = (restaurantName: string): string =>
  getInitials(restaurantName);
