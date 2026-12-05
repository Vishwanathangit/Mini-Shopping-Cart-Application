import type { Request, Response } from 'express';
import * as orderService from '../services/order.service';
import { sendSuccess } from '../utils/api-response';
import { AppError } from '../utils/app-error';
import { asyncHandler } from '../utils/async-handler';

export const createOrder = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError('Authentication required', 401);
  }

  const order = await orderService.createOrderFromCart(req.user.id);
  return sendSuccess(res, 201, 'Order placed successfully', { order });
});

export const getOrders = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError('Authentication required', 401);
  }

  const orders = await orderService.getUserOrders(req.user.id);
  return sendSuccess(res, 200, 'Orders retrieved successfully', { orders });
});

export const getOrderById = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user) {
      throw new AppError('Authentication required', 401);
    }

    const orderId = String(req.params.id);
    const order = await orderService.getOrderById(req.user.id, orderId);
    return sendSuccess(res, 200, 'Order retrieved successfully', { order });
  }
);
