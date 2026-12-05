import { API_ENDPOINTS } from '@/constants/api-endpoints';
import { apiClient } from '@/services/api/axios-instance';
import type { ApiResponse } from '@/types/api.types';
import type {
  AddToCartRequest,
  Cart,
  CartResponse,
  UpdateCartRequest,
} from '@/types/cart.types';

export const cartService = {
  async getCart(): Promise<Cart> {
    const { data } = await apiClient.get<ApiResponse<CartResponse>>(
      API_ENDPOINTS.CART.GET
    );
    return data.data.cart;
  },

  async addItem(payload: AddToCartRequest): Promise<Cart> {
    const { data } = await apiClient.post<ApiResponse<CartResponse>>(
      API_ENDPOINTS.CART.ADD_ITEM,
      payload
    );
    return data.data.cart;
  },

  async updateItem(itemId: string, payload: UpdateCartRequest): Promise<Cart> {
    const { data } = await apiClient.patch<ApiResponse<CartResponse>>(
      API_ENDPOINTS.CART.UPDATE_ITEM(itemId),
      payload
    );
    return data.data.cart;
  },

  async removeItem(itemId: string): Promise<Cart> {
    const { data } = await apiClient.delete<ApiResponse<CartResponse>>(
      API_ENDPOINTS.CART.REMOVE_ITEM(itemId)
    );
    return data.data.cart;
  },

  async clearCart(): Promise<Cart> {
    const { data } = await apiClient.delete<ApiResponse<CartResponse>>(
      API_ENDPOINTS.CART.CLEAR
    );
    return data.data.cart;
  },
};
