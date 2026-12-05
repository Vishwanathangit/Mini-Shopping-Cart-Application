import { create } from 'zustand';
import { cartService } from '@/services/cart.service';
import type { AddToCartRequest, Cart, CartItem } from '@/types/cart.types';
import { parseApiError } from '@/utils/error-handler';

interface CartState {
  cart: Cart | null;
  items: CartItem[];
  itemCount: number;
  totalAmount: number;
  isLoading: boolean;
  isMutating: boolean;
  error: string | null;
  fetchCart: () => Promise<void>;
  addItem: (payload: AddToCartRequest) => Promise<void>;
  updateQuantity: (itemId: string, quantity: number) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  resetCart: () => void;
}

function applyCartResponse(cart: Cart) {
  return {
    cart,
    items: cart.items,
    itemCount: cart.itemCount,
    totalAmount: cart.totalAmount,
    error: null,
  };
}

export const useCartStore = create<CartState>((set) => ({
  cart: null,
  items: [],
  itemCount: 0,
  totalAmount: 0,
  isLoading: false,
  isMutating: false,
  error: null,

  fetchCart: async () => {
    set({ isLoading: true, error: null });
    try {
      const cart = await cartService.getCart();
      set({ ...applyCartResponse(cart), isLoading: false });
    } catch (error) {
      const parsed = parseApiError(error);
      set({ isLoading: false, error: parsed.message });
      throw error;
    }
  },

  addItem: async (payload) => {
    set({ isMutating: true, error: null });
    try {
      const cart = await cartService.addItem(payload);
      set({ ...applyCartResponse(cart), isMutating: false });
    } catch (error) {
      const parsed = parseApiError(error);
      set({ isMutating: false, error: parsed.message });
      throw error;
    }
  },

  updateQuantity: async (itemId, quantity) => {
    set({ isMutating: true, error: null });
    try {
      const cart = await cartService.updateItem(itemId, { quantity });
      set({ ...applyCartResponse(cart), isMutating: false });
    } catch (error) {
      const parsed = parseApiError(error);
      set({ isMutating: false, error: parsed.message });
      throw error;
    }
  },

  removeItem: async (itemId) => {
    set({ isMutating: true, error: null });
    try {
      const cart = await cartService.removeItem(itemId);
      set({ ...applyCartResponse(cart), isMutating: false });
    } catch (error) {
      const parsed = parseApiError(error);
      set({ isMutating: false, error: parsed.message });
      throw error;
    }
  },

  clearCart: async () => {
    set({ isMutating: true, error: null });
    try {
      const cart = await cartService.clearCart();
      set({ ...applyCartResponse(cart), isMutating: false });
    } catch (error) {
      const parsed = parseApiError(error);
      set({ isMutating: false, error: parsed.message });
      throw error;
    }
  },

  resetCart: () => {
    set({
      cart: null,
      items: [],
      itemCount: 0,
      totalAmount: 0,
      isLoading: false,
      isMutating: false,
      error: null,
    });
  },
}));
