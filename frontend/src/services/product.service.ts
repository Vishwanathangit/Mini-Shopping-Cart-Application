import { API_ENDPOINTS } from '@/constants/api-endpoints';
import { apiClient } from '@/services/api/axios-instance';
import type { ApiResponse } from '@/types/api.types';
import type {
  Product,
  ProductDetailResponse,
  ProductListResponse,
  ProductQueryParams,
} from '@/types/product.types';

export const productService = {
  async getProducts(params?: ProductQueryParams): Promise<ProductListResponse> {
    const { data } = await apiClient.get<ApiResponse<ProductListResponse>>(
      API_ENDPOINTS.PRODUCTS.LIST,
      {
        params: {
          page: params?.page,
          limit: params?.limit,
          search: params?.search || undefined,
        },
      }
    );
    return data.data;
  },

  async getProductById(id: string): Promise<Product> {
    const { data } = await apiClient.get<ApiResponse<ProductDetailResponse>>(
      API_ENDPOINTS.PRODUCTS.DETAIL(id)
    );
    return data.data.product;
  },
};
