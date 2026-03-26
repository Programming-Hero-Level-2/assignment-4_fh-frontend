import { categories, restaurants } from '@/data/mock-data';
import type { HomeFilters } from './home.types';

export const HOME_DEFAULT_FILTERS: HomeFilters = {
  category: [],
  priceRange: [],
  rating: [],
  isVeg: false,
  maxDeliveryTime: 60,
};

export const HOME_PAGE_SIZE = 10;

export const HOME_CATEGORIES = categories;
export const HOME_RESTAURANTS = restaurants;
export const HOME_FEATURED_RESTAURANTS = restaurants.filter(
  (restaurant) => restaurant.featured && restaurant.isOpen,
);
