import { z } from 'zod';

export const addCartItemSchema = {
  body: z.object({
    productId: z.string().uuid('Invalid product ID'),
    quantity: z
      .number()
      .int('Quantity must be an integer')
      .min(1, 'Quantity must be at least 1')
      .max(100, 'Quantity cannot exceed 100 per item'),
  }),
};

export const updateCartItemSchema = {
  params: z.object({
    id: z.string().uuid('Invalid cart item ID'),
  }),
  body: z.object({
    quantity: z
      .number()
      .int('Quantity must be an integer')
      .min(1, 'Quantity must be at least 1')
      .max(100, 'Quantity cannot exceed 100 per item'),
  }),
};

export const cartItemIdParamSchema = {
  params: z.object({
    id: z.string().uuid('Invalid cart item ID'),
  }),
};
