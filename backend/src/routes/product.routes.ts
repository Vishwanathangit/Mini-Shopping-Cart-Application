import { Router } from 'express';
import * as productController from '../controllers/product.controller';
import { validate } from '../middlewares/validate.middleware';
import {
  listProductsSchema,
  productIdParamSchema,
} from '../validators/product.validator';

const router = Router();

router.get('/', validate(listProductsSchema), productController.getProducts);
router.get(
  '/:id',
  validate(productIdParamSchema),
  productController.getProductById
);

export default router;
