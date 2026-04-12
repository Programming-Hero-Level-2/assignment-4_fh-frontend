import { RestaurantProfileFormInput } from './profile.schemas';

export type SelectOption = {
  label: string;
  value: string;
};

export const defaultProfileFormValues: RestaurantProfileFormInput = {
  name: '',
  businessEmail: '',
  phone: '',
  bio: '',
  address: '',
  logo: '',
  cover: '',
  openingHours: '',
  closingHours: '',
  isOpen: true,
  deliveryFee: '',
  deliveryTime: '30',
  minimumOrderAmount: '1',
  cuisineIds: [],
  tags: [],
};

export const restaurantTagOptions: SelectOption[] = [
  'Popular',
  'Fast Delivery',
  'Best Seller',
  'Family Friendly',
  'Late Night',
  'Budget Friendly',
  'Healthy',
  'Signature Items',
].map((tag) => ({
  label: tag,
  value: tag,
}));
