import type { PaginationMeta } from './api.types';

export interface ProductDto {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  stock: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProductQueryParams {
  page: number;
  limit: number;
  search?: string;
}

export interface PaginatedProducts {
  items: ProductDto[];
  pagination: PaginationMeta;
}
