export interface HomeFilters {
  category: string[];
  priceRange: string[];
  rating: number[];
  isVeg: boolean;
  maxDeliveryTime: number;
}

export interface HomeRestaurantFiltersResult {
  filters: HomeFilters;
  search: string;
  activeFilterCount: number;
  currentPage: number;
  totalPages: number;
  filteredRestaurantsCount: number;
  paginatedRestaurants: import('@/types').Restaurant[];
  handleFiltersChange: (filters: HomeFilters) => void;
  handleSearchChange: (value: string) => void;
  handlePageChange: (page: number) => void;
  resetFilters: () => void;
}
