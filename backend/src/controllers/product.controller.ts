import type { Request, Response } from 'express';
import * as productService from '../services/product.service';
import { sendSuccess } from '../utils/api-response';
import { asyncHandler } from '../utils/async-handler';

export const getProducts = asyncHandler(async (req: Request, res: Response) => {
  const page = req.query.page ? Number(req.query.page) : 1;
  const limit = req.query.limit ? Number(req.query.limit) : 12;
  const search =
    typeof req.query.search === 'string' && req.query.search.trim().length > 0
      ? req.query.search.trim()
      : undefined;

  const result = await productService.listProducts({ page, limit, search });
  return sendSuccess(res, 200, 'Products retrieved successfully', result);
});

export const getProductById = asyncHandler(
  async (req: Request, res: Response) => {
    const productId = String(req.params.id);
    const product = await productService.getProductById(productId);
    return sendSuccess(res, 200, 'Product retrieved successfully', { product });
  }
);
