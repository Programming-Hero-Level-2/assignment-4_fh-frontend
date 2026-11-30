import type {
  CartItem,
  OrderStatus,
  PaginationType,
  Order as BaseOrder,
} from '..';
import type { Address } from '../address';

export type OrderSummary = {
  id: string;
  restaurantId: string;
  restaurantName: string;
  total: number;
  status: OrderStatus;
  createdAt: string;
  updatedAt?: string;
  items: CartItem[];
};

export type OrderDetails = OrderSummary & {
  userId?: string;
  deliveryFee?: number;
  paymentMethod?: 'cod';
  address: Address | string;
  specialInstructions?: string | null;
  estimatedDelivery?: string | null;
};

export type OrderListResponse = {
  code: number;
  success: boolean;
  message: string;
  data: BaseOrder[];
  pagination?: PaginationType;
};

export type OrderDetailsResponse = {
  code: number;
  success: boolean;
  message: string;
  data: OrderDetails;
};

export type ProviderOrderStatusPayload =
  | 'PLACED'
  | 'PREPARING'
  | 'READY'
  | 'DELIVERED'
  | 'CANCELLED';

export type CheckoutPayload = {
  restaurantId: string;
  customerName: string;
  email?: string;
  deliveryAddress?: string;
  phone: string;
  note?: string;
  paymentMethod: 'COD';
  items: Array<{
    mealId: string;
    quantity: number;
  }>;
};

export type CheckoutResponse = {
  code: number;
  success: boolean;
  message: string;
  data: {
    order: OrderDetails;
  };
};

export type CheckoutPageClientProps = {
  initialPrimaryAddress: Address | null;
};

export type CheckoutAddressSectionProps = {
  primaryAddressExists: boolean;
  selectedAddress: Address | null;
  tempAddress: Address | null;
  primaryAddressNote: string;
  onPrimaryAddressNoteChange: (note: string) => void;
  onSetTempAddress: (address: Address) => void;
  onClearTempAddress: () => void;
  onClearCheckoutError: () => void;
  onLoginRequired: () => void;
};

export type CheckoutSummaryItem = {
  id: string;
  name: string;
  quantity: number;
  lineTotal: number;
};

export type CheckoutSummaryCardProps = {
  restaurantName?: string;
  totalItems: number;
  originalSubtotal: number;
  discountTotal: number;
  deliveryFee: number;
  total: number;
  items: CheckoutSummaryItem[];
  checkoutError: string | null;
  isSubmittingCheckout: boolean;
  canCheckout: boolean;
  onCheckout: () => void;
};

type MenuItem = {
  id: string;
  imageUrl: string | null;
  name: string;
  slug: string;
};

type OrderItem = {
  menuItem: MenuItem;
  quantity: number;
};

export type Order = {
  id: string;
  orderId: string;
  totalAmount: number;
  totalItems: number;
  status: 'PLACED' | 'PREPARING' | 'READY' | 'DELIVERED' | 'CANCELLED';
  paymentMethod: 'COD';
  paymentStatus: 'PAID' | 'UNPAID';
  customerName: string;
  deliveryAddress: string;
  phone: string;
  note: string | null;
  userId: string;
  providerId: string;
  createdAt: string;
  updatedAt: string;
  customerProfileId: string;
  user: {
    id: string;
    name: string;
    email: string;
  };
  provider: {
    id: string;
    name: string;
    slug: string;
  };

  items: OrderItem[];
};
