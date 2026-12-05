import type { Pagination } from '@/types/api.types';

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  stock: number;
  createdAt: string;
  updatedAt: string;
}

export interface ProductListResponse {
  items: Product[];
  pagination: Pagination;
}

export interface ProductDetailResponse {
  product: Product;
}

export interface ProductQueryParams {
  page?: number;
  limit?: number;
  search?: string;
}
