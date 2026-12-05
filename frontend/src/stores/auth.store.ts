import { create } from 'zustand';
import { registerUnauthorizedHandler } from '@/services/api/axios-instance';
import { authService } from '@/services/auth.service';
import { useCartStore } from '@/stores/cart.store';
import type { LoginRequest, RegisterRequest, User } from '@/types/auth.types';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isInitializing: boolean;
  isLoading: boolean;
  register: (payload: RegisterRequest) => Promise<User>;
  login: (payload: LoginRequest) => Promise<User>;
  logout: () => Promise<void>;
  fetchCurrentUser: () => Promise<void>;
  clearAuth: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isInitializing: true,
  isLoading: false,

  register: async (payload) => {
    set({ isLoading: true });
    try {
      const user = await authService.register(payload);
      return user;
    } finally {
      set({ isLoading: false });
    }
  },

  login: async (payload) => {
    set({ isLoading: true });
    try {
      const user = await authService.login(payload);
      set({ user, isAuthenticated: true, isInitializing: false });
      await useCartStore.getState().fetchCart();
      return user;
    } finally {
      set({ isLoading: false });
    }
  },

  logout: async () => {
    set({ isLoading: true });
    try {
      await authService.logout();
    } finally {
      useCartStore.getState().resetCart();
      set({
        user: null,
        isAuthenticated: false,
        isLoading: false,
        isInitializing: false,
      });
    }
  },

  fetchCurrentUser: async () => {
    set({ isInitializing: true });
    try {
      const user = await authService.getMe();
      set({ user, isAuthenticated: true });
      await useCartStore.getState().fetchCart();
    } catch {
      useCartStore.getState().resetCart();
      set({ user: null, isAuthenticated: false });
    } finally {
      set({ isInitializing: false });
    }
  },

  clearAuth: () => {
    useCartStore.getState().resetCart();
    set({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      isInitializing: false,
    });
  },
}));

registerUnauthorizedHandler(() => {
  useAuthStore.getState().clearAuth();
});
