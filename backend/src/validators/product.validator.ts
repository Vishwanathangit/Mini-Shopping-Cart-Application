import { z } from 'zod';

export const listProductsSchema = {
  query: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(12),
    search: z.string().trim().max(100).optional(),
  }),
};

export const productIdParamSchema = {
  params: z.object({
    id: z.string().uuid('Invalid product ID'),
  }),
};
