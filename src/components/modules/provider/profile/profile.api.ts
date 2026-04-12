import { getCuisines } from '@/services/cuisine';
import { RestaurantProfileFormInput } from './profile.schemas';
import { SelectOption } from './profile.constants';
import { CreateProviderPayload } from '@/types/provider';

export const fetchActiveCuisineOptions = async (): Promise<SelectOption[]> => {
  const response = await getCuisines({
    page: 1,
    pageSize: 100,
    status: 'ACTIVE',
  });

  return response.cuisines.map((cuisine) => ({
    label: cuisine.name,
    value: cuisine.id,
  }));
};

export const toProviderPayload = (
  data: RestaurantProfileFormInput,
): CreateProviderPayload => ({
  name: data.name,
  isOpen: Boolean(data.isOpen),
  businessEmail: data.businessEmail || null,
  phone: data.phone || null,
  bio: data.bio || null,
  address: data.address,
  logo: data.logo || null,
  cover: data.cover || null,
  openingHours: data.openingHours,
  closingHours: data.closingHours,
  deliveryFee: Number(data.deliveryFee),
  deliveryTime: Number(data.deliveryTime),
  minimumOrderAmount: Number(data.minimumOrderAmount),
  cuisineIds: data.cuisineIds,
});
