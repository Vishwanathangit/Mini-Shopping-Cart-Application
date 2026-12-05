import { Router } from 'express';
import * as cartController from '../controllers/cart.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';
import {
  addCartItemSchema,
  cartItemIdParamSchema,
  updateCartItemSchema,
} from '../validators/cart.validator';

const router = Router();

router.use(authenticate);

router.get('/', cartController.getCart);
router.post('/items', validate(addCartItemSchema), cartController.addCartItem);
router.patch(
  '/items/:id',
  validate(updateCartItemSchema),
  cartController.updateCartItem
);
router.delete(
  '/items/:id',
  validate(cartItemIdParamSchema),
  cartController.removeCartItem
);
router.delete('/', cartController.clearCart);

export default router;
