import type { Request, Response } from 'express';
import * as cartService from '../services/cart.service';
import type {
  AddCartItemInput,
  UpdateCartItemInput,
} from '../types/cart.types';
import { sendSuccess } from '../utils/api-response';
import { AppError } from '../utils/app-error';
import { asyncHandler } from '../utils/async-handler';

export const getCart = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError('Authentication required', 401);
  }

  const cart = await cartService.getCart(req.user.id);
  return sendSuccess(res, 200, 'Cart retrieved successfully', { cart });
});

export const addCartItem = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError('Authentication required', 401);
  }

  const cart = await cartService.addItem(
    req.user.id,
    req.body as AddCartItemInput
  );
  return sendSuccess(res, 201, 'Item added to cart successfully', { cart });
});

export const updateCartItem = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user) {
      throw new AppError('Authentication required', 401);
    }

    const itemId = String(req.params.id);
    const { quantity } = req.body as UpdateCartItemInput;
    const cart = await cartService.updateItemQuantity(
      req.user.id,
      itemId,
      quantity
    );
    return sendSuccess(res, 200, 'Cart item updated successfully', { cart });
  }
);

export const removeCartItem = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user) {
      throw new AppError('Authentication required', 401);
    }

    const itemId = String(req.params.id);
    const cart = await cartService.removeItem(req.user.id, itemId);
    return sendSuccess(res, 200, 'Cart item removed successfully', { cart });
  }
);

export const clearCart = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError('Authentication required', 401);
  }

  const cart = await cartService.clearCart(req.user.id);
  return sendSuccess(res, 200, 'Cart cleared successfully', { cart });
});
