import type { PaginationType } from '..';

export type CuisineStatus = 'ACTIVE' | 'INACTIVE';
export type Cuisine = {
  id: string;
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
  status: CuisineStatus;
  createdAt: string;
  updatedAt: string;
};

export type CuisineListResponse = {
  code: number;
  success: boolean;
  cuisines: Cuisine[];
  pagination: PaginationType;
};
