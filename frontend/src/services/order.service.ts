import { API_ENDPOINTS } from '@/constants/api-endpoints';
import { apiClient } from '@/services/api/axios-instance';
import type { ApiResponse } from '@/types/api.types';
import type {
  Order,
  OrderDetailResponse,
  OrderListResponse,
} from '@/types/order.types';

export const orderService = {
  async createOrder(): Promise<Order> {
    const { data } = await apiClient.post<ApiResponse<OrderDetailResponse>>(
      API_ENDPOINTS.ORDERS.CREATE
    );
    return data.data.order;
  },

  async getOrders(): Promise<Order[]> {
    const { data } = await apiClient.get<ApiResponse<OrderListResponse>>(
      API_ENDPOINTS.ORDERS.LIST
    );
    return data.data.orders;
  },

  async getOrderById(id: string): Promise<Order> {
    const { data } = await apiClient.get<ApiResponse<OrderDetailResponse>>(
      API_ENDPOINTS.ORDERS.DETAIL(id)
    );
    return data.data.order;
  },
};
