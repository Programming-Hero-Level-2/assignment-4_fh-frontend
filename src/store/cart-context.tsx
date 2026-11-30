'use client';

import React, {
  createContext,
  useContext,
  useReducer,
  useCallback,
  useMemo,
  useEffect,
  useState,
} from 'react';
import type { Cart, CartItem, MenuItem } from '@/types';
import { getCartPriceBreakdown } from '@/lib/pricing';

// ─── State ────────────────────────────────────────────────────────────────────

interface CartState {
  cart: Cart;
  isOpen: boolean;
  pendingItem: {
    menuItem: MenuItem;
    restaurantId: string;
    restaurantName: string;
  } | null;
}

const initialCart: Cart = {
  restaurantId: null,
  restaurantName: null,
  deliveryFee: 0,
  items: [],
};

const initialState: CartState = {
  cart: initialCart,
  isOpen: false,
  pendingItem: null,
};

const CART_STORAGE_KEY = 'fh-frontend-cart';

function isValidCart(value: unknown): value is Cart {
  if (!value || typeof value !== 'object') return false;

  const cart = value as Cart;
  return ('restaurantId' in cart && typeof cart.restaurantId === 'string') ||
    cart.restaurantId === null
    ? Array.isArray(cart.items)
    : false;
}

function normalizeCart(cart: Cart): Cart {
  return {
    ...cart,
    deliveryFee: Number(cart.deliveryFee ?? 0),
  };
}

function initializeCartState(): CartState {
  if (typeof window === 'undefined') {
    return initialState;
  }

  try {
    const storedValue = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!storedValue) {
      return initialState;
    }

    const parsedValue = JSON.parse(storedValue) as unknown;
    if (!isValidCart(parsedValue)) {
      return initialState;
    }

    return {
      ...initialState,
      cart: normalizeCart(parsedValue),
    };
  } catch {
    return initialState;
  }
}

// ─── Actions ──────────────────────────────────────────────────────────────────

type CartAction =
  | {
      type: 'ADD_ITEM';
      payload: {
        menuItem: MenuItem;
        restaurantId: string;
        restaurantName: string;
        deliveryFee: number;
      };
    }
  | { type: 'REMOVE_ITEM'; payload: { itemId: string } }
  | { type: 'UPDATE_QUANTITY'; payload: { itemId: string; quantity: number } }
  | { type: 'CLEAR_CART' }
  | { type: 'HYDRATE_CART'; payload: Cart }
  | { type: 'CONFIRM_CLEAR_AND_ADD' }
  | {
      type: 'SET_PENDING_ITEM';
      payload: {
        menuItem: MenuItem;
        restaurantId: string;
        restaurantName: string;
      };
    }
  | { type: 'CANCEL_PENDING' }
  | { type: 'TOGGLE_CART'; payload?: boolean };

// ─── Reducer ──────────────────────────────────────────────────────────────────

function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case 'ADD_ITEM': {
      const { menuItem, restaurantId, restaurantName, deliveryFee } =
        action.payload;

      // Different restaurant — set pending, require confirmation
      if (state.cart.restaurantId && state.cart.restaurantId !== restaurantId) {
        return {
          ...state,
          pendingItem: { menuItem, restaurantId, restaurantName },
        };
      }

      const existingIndex = state.cart.items.findIndex(
        (i) => i.menuItem.id === menuItem.id,
      );

      let newItems: CartItem[];
      if (existingIndex >= 0) {
        newItems = state.cart.items.map((item, idx) =>
          idx === existingIndex
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        );
      } else {
        newItems = [...state.cart.items, { menuItem, quantity: 1 }];
      }

      return {
        ...state,
        cart: {
          restaurantId,
          restaurantName,
          deliveryFee,
          items: newItems,
        },
        pendingItem: null,
      };
    }

    case 'REMOVE_ITEM': {
      const newItems = state.cart.items.filter(
        (i) => i.menuItem.id !== action.payload.itemId,
      );
      const reset = newItems.length === 0;
      return {
        ...state,
        cart: reset ? initialCart : { ...state.cart, items: newItems },
      };
    }

    case 'UPDATE_QUANTITY': {
      const { itemId, quantity } = action.payload;
      if (quantity <= 0) {
        return cartReducer(state, { type: 'REMOVE_ITEM', payload: { itemId } });
      }
      const newItems = state.cart.items.map((item) =>
        item.menuItem.id === itemId ? { ...item, quantity } : item,
      );
      return { ...state, cart: { ...state.cart, items: newItems } };
    }

    case 'CLEAR_CART':
      return { ...state, cart: initialCart, pendingItem: null };

    case 'HYDRATE_CART':
      return { ...state, cart: action.payload };

    case 'CONFIRM_CLEAR_AND_ADD': {
      if (!state.pendingItem) return state;
      const { menuItem, restaurantId, restaurantName } = state.pendingItem;
      return {
        ...state,
        cart: {
          restaurantId,
          restaurantName,
          deliveryFee: state.cart.deliveryFee,
          items: [{ menuItem, quantity: 1 }],
        },
        pendingItem: null,
      };
    }

    case 'SET_PENDING_ITEM':
      return { ...state, pendingItem: action.payload };

    case 'CANCEL_PENDING':
      return { ...state, pendingItem: null };

    case 'TOGGLE_CART':
      return {
        ...state,
        isOpen: action.payload !== undefined ? action.payload : !state.isOpen,
      };

    default:
      return state;
  }
}

// ─── Context ──────────────────────────────────────────────────────────────────

interface CartContextValue {
  cart: Cart;
  isOpen: boolean;
  pendingItem: CartState['pendingItem'];
  addItem: (
    menuItem: MenuItem,
    restaurantId: string,
    restaurantName: string,
    deliveryFee: number,
  ) => void;
  removeItem: (itemId: string) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
  confirmClearAndAdd: () => void;
  cancelPending: () => void;
  toggleCart: (open?: boolean) => void;
  totalItems: number;
  originalSubtotal: number;
  subtotal: number;
  discountTotal: number;
}

const CartContext = createContext<CartContextValue | null>(null);

// ─── Provider ─────────────────────────────────────────────────────────────────

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, initialState);
  const [isHydrated, setIsHydrated] = useState(false);

  const addItem = useCallback(
    (
      menuItem: MenuItem,
      restaurantId: string,
      restaurantName: string,
      deliveryFee: number,
    ) =>
      dispatch({
        type: 'ADD_ITEM',
        payload: { menuItem, restaurantId, restaurantName, deliveryFee },
      }),
    [],
  );

  const removeItem = useCallback(
    (itemId: string) => dispatch({ type: 'REMOVE_ITEM', payload: { itemId } }),
    [],
  );

  const updateQuantity = useCallback(
    (itemId: string, quantity: number) =>
      dispatch({ type: 'UPDATE_QUANTITY', payload: { itemId, quantity } }),
    [],
  );

  const clearCart = useCallback(() => dispatch({ type: 'CLEAR_CART' }), []);

  const confirmClearAndAdd = useCallback(
    () => dispatch({ type: 'CONFIRM_CLEAR_AND_ADD' }),
    [],
  );

  const cancelPending = useCallback(
    () => dispatch({ type: 'CANCEL_PENDING' }),
    [],
  );

  const toggleCart = useCallback(
    (open?: boolean) => dispatch({ type: 'TOGGLE_CART', payload: open }),
    [],
  );

  const totalItems = useMemo(
    () => state.cart.items.reduce((sum, i) => sum + i.quantity, 0),
    [state.cart.items],
  );

  const { originalSubtotal, subtotal, discountTotal } = useMemo(
    () => getCartPriceBreakdown(state.cart.items),
    [state.cart.items],
  );

  useEffect(() => {
    const storedState = initializeCartState();

    if (storedState.cart.items.length > 0) {
      dispatch({ type: 'HYDRATE_CART', payload: storedState.cart });
    }

    setIsHydrated(true);
  }, []);

  useEffect(() => {
    if (!isHydrated) return;

    try {
      if (state.cart.items.length === 0) {
        window.localStorage.removeItem(CART_STORAGE_KEY);
        return;
      }

      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(state.cart));
    } catch {
      // Ignore storage errors so cart interaction still works.
    }
  }, [isHydrated, state.cart]);

  const value = useMemo<CartContextValue>(
    () => ({
      cart: state.cart,
      isOpen: state.isOpen,
      pendingItem: state.pendingItem,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
      confirmClearAndAdd,
      cancelPending,
      toggleCart,
      totalItems,
      originalSubtotal,
      subtotal,
      discountTotal,
    }),
    [
      state,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
      confirmClearAndAdd,
      cancelPending,
      toggleCart,
      totalItems,
      originalSubtotal,
      subtotal,
      discountTotal,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
