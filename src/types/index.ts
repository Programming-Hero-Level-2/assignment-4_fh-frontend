// ─── Core Entity Types ──────────────────────────────────────────────────────

export type OrderStatus =
  | 'placed'
  | 'preparing'
  | 'ready'
  | 'delivered'
  | 'cancelled';

export type UserRole = 'customer' | 'provider' | 'admin';

export type User = {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
  avatar?: string;
  isActive: boolean;
  createdAt: string;
  orderCount?: number;
};

export interface Category {
  id: string;
  name: string;
  icon: string;
  image: string;
  slug: string;
  itemCount: number;
}

export interface MenuItem {
  id: string;
  restaurantId: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  isVeg: boolean;
  isPopular: boolean;
  isBestSeller: boolean;
  discount?: number | null;
  discountType?: 'PERCENTAGE' | 'FIXED' | null;
  preparationTime: string;
  calories?: number;
}

export interface Restaurant {
  id: string;
  name: string;
  slug?: string;
  image: string;
  banner?: string;
  cuisine: string[];
  rating: number;
  reviewCount: number;
  deliveryTime: string;
  deliveryFee: number;
  minOrder?: number;
  isVeg: boolean;
  isOpen: boolean;
  address: string;
  tags: string[];
  categories?: string[];
  priceRange?: 'budget' | 'mid' | 'premium';
  featured?: boolean;
}

export interface CartItem {
  menuItem: MenuItem;
  quantity: number;
}

export interface Cart {
  restaurantId: string | null;
  restaurantName: string | null;
  deliveryFee: number;
  items: CartItem[];
}

export interface Order {
  id: string;
  orderNumber?: string;
  userId: string;
  customerName?: string;
  restaurantId: string;
  restaurantName: string;
  items: CartItem[];
  status: OrderStatus;
  total: number;
  deliveryFee: number;
  createdAt: string;
  updatedAt: string;
  address: string;
  paymentMethod: 'cod';
  estimatedDelivery?: string;
  specialInstructions?: string;
}

// ─── Filter Types ────────────────────────────────────────────────────────────

export interface RestaurantFilters {
  category: string | null;
  priceRange: ('budget' | 'mid' | 'premium')[];
  rating: number | null;
  isVeg: boolean;
  maxDeliveryTime: number | null;
}

// ─── Dashboard Types ─────────────────────────────────────────────────────────

export interface StatCard {
  title: string;
  value: string;
  change: string;
  changeType: 'positive' | 'negative' | 'neutral';
  icon: string;
}

export interface ChartDataPoint {
  name: string;
  revenue: number;
  orders: number;
}

// ─── Provider Types ──────────────────────────────────────────────────────────

export interface Meal {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  isVeg: boolean;
  isAvailable: boolean;
  discount?: number | null;
  discountType?: 'PERCENTAGE' | 'FIXED' | null;
  preparationTime: string;
  orders: number;
}

// ─── Pagination ──────────────────────────────────────────────────────────────

export type PaginationType = {
  totalItems: number;
  totalPages: number;
  currentPage: number;
  next: number | null;
  prev: number | null;
};
