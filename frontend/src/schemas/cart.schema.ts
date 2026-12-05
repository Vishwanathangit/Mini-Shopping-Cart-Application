import { z } from 'zod';

export const cartQuantitySchema = z
  .number()
  .int('Quantity must be an integer')
  .min(1, 'Quantity must be at least 1')
  .max(100, 'Quantity cannot exceed 100 per item');

export const addCartItemSchema = z.object({
  productId: z.string().uuid('Invalid product ID'),
  quantity: cartQuantitySchema,
});

export const updateCartItemSchema = z.object({
  quantity: cartQuantitySchema,
});

export type AddCartItemFormValues = z.infer<typeof addCartItemSchema>;
export type UpdateCartItemFormValues = z.infer<typeof updateCartItemSchema>;
