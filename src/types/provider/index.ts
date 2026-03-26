import { Pagination } from '@/types';

export type R = {
  id: string;
  name: string;
  slug: string;
  cover?: string;
  logo?: string;
  isOpen: boolean;
  deliveryTime: number;
  deliveryFee: number;
  minimumOrder: number;
  cuisines: string[];
  address: string;
};

export type Restaurant = {
  id: string;
  name: string;
  slug: string;
  cover?: string | null;
  logo?: string | null;
  cuisines: string[];
  rating: number;
  reviewCount: number;
  deliveryTime: string;
  deliveryFee: number;
  minOrder: number;
  isVeg: boolean;
  isOpen: boolean;
  address: string;
  isFeatured: boolean;
  openingHours: string;
  closingHours: string;
  // priceRange: 'budget' | 'mid' | 'premium';
  // tags: string[];
};

export type Provider = {
  id: string;
  name: string;
  cover?: string | null;
  logo?: string | null;
  slug: string;
  isOpen: boolean;
  deliveryTime: number;
  deliveryFee: number;
  minimumOrder: number;
  cuisines: string[];
};
export type RestaurantListResponse = {
  code: number;
  message: string;
  success: boolean;
  providers: Provider[];
  pagination: Pagination;
};
