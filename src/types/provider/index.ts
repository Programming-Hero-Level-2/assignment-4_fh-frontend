import { PaginationType } from '@/types';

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

export type CreateProviderPayload = {
  name: string;
  isOpen?: boolean;
  businessEmail?: string | null;
  phone?: string | null;
  bio?: string | null;
  address: string;
  logo?: string | null;
  cover?: string | null;
  openingHours: string;
  closingHours: string;
  isFeatured?: boolean;
  deliveryFee: number;
  deliveryTime: number;
  minimumOrderAmount: number;
  cuisineIds: string[];
};

export type RestaurantListResponse = {
  code: number;
  message: string;
  success: boolean;
  providers: Provider[];
  pagination: PaginationType;
};
