'use client';

import React, {
  createContext,
  useContext,
  useReducer,
  useCallback,
  useMemo,
} from 'react';
import type { Cart, CartItem, MenuItem } from '@/types';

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
  items: [],
};

const initialState: CartState = {
  cart: initialCart,
  isOpen: false,
  pendingItem: null,
};

// ─── Actions ──────────────────────────────────────────────────────────────────

type CartAction =
  | {
      type: 'ADD_ITEM';
      payload: {
        menuItem: MenuItem;
        restaurantId: string;
        restaurantName: string;
      };
    }
  | { type: 'REMOVE_ITEM'; payload: { itemId: string } }
  | { type: 'UPDATE_QUANTITY'; payload: { itemId: string; quantity: number } }
  | { type: 'CLEAR_CART' }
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
      const { menuItem, restaurantId, restaurantName } = action.payload;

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
        cart: { restaurantId, restaurantName, items: newItems },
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

    case 'CONFIRM_CLEAR_AND_ADD': {
      if (!state.pendingItem) return state;
      const { menuItem, restaurantId, restaurantName } = state.pendingItem;
      return {
        ...state,
        cart: {
          restaurantId,
          restaurantName,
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
  ) => void;
  removeItem: (itemId: string) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
  confirmClearAndAdd: () => void;
  cancelPending: () => void;
  toggleCart: (open?: boolean) => void;
  totalItems: number;
  subtotal: number;
}

const CartContext = createContext<CartContextValue | null>(null);

// ─── Provider ─────────────────────────────────────────────────────────────────

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, initialState);

  const addItem = useCallback(
    (menuItem: MenuItem, restaurantId: string, restaurantName: string) =>
      dispatch({
        type: 'ADD_ITEM',
        payload: { menuItem, restaurantId, restaurantName },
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

  const subtotal = useMemo(
    () =>
      state.cart.items.reduce(
        (sum, i) => sum + i.menuItem.price * i.quantity,
        0,
      ),
    [state.cart.items],
  );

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
      subtotal,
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
      subtotal,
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
