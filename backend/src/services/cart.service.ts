import { and, asc, eq } from 'drizzle-orm';
import { db } from '../config/database';
import { cartItems, carts, products } from '../database/schema';
import type {
  AddCartItemInput,
  CartDto,
  CartItemDto,
} from '../types/cart.types';
import { AppError } from '../utils/app-error';

async function getOrCreateCart(userId: string) {
  const existingCart = await db.query.carts.findFirst({
    where: eq(carts.userId, userId),
  });

  if (existingCart) {
    return existingCart;
  }

  await db.insert(carts).values({ userId }).onConflictDoNothing();

  const createdCart = await db.query.carts.findFirst({
    where: eq(carts.userId, userId),
  });

  if (!createdCart) {
    throw new AppError('Failed to initialize cart', 500);
  }

  return createdCart;
}

export async function getCart(userId: string): Promise<CartDto> {
  const cart = await getOrCreateCart(userId);

  const rows = await db.query.cartItems.findMany({
    where: eq(cartItems.cartId, cart.id),
    with: {
      product: true,
    },
    orderBy: asc(cartItems.createdAt),
  });

  const items: CartItemDto[] = rows.map((row) => {
    const unitPrice = Number(row.product.price);
    const subtotal = Number((unitPrice * row.quantity).toFixed(2));

    return {
      id: row.id,
      productId: row.productId,
      quantity: row.quantity,
      subtotal,
      product: {
        id: row.product.id,
        name: row.product.name,
        description: row.product.description,
        price: unitPrice,
        imageUrl: row.product.imageUrl,
        stock: row.product.stock,
      },
    };
  });

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalAmount = Number(
    items.reduce((sum, item) => sum + item.subtotal, 0).toFixed(2)
  );

  return {
    id: cart.id,
    items,
    itemCount,
    totalAmount,
  };
}

export async function addItem(
  userId: string,
  input: AddCartItemInput
): Promise<CartDto> {
  const product = await db.query.products.findFirst({
    where: eq(products.id, input.productId),
  });

  if (!product) {
    throw new AppError('Product not found', 404);
  }

  const cart = await getOrCreateCart(userId);

  const existingItem = await db.query.cartItems.findFirst({
    where: and(
      eq(cartItems.cartId, cart.id),
      eq(cartItems.productId, product.id)
    ),
  });

  const nextQuantity = (existingItem?.quantity ?? 0) + input.quantity;

  if (nextQuantity > product.stock) {
    throw new AppError(
      `Insufficient stock for "${product.name}". Available: ${product.stock}`,
      400
    );
  }

  if (existingItem) {
    await db
      .update(cartItems)
      .set({ quantity: nextQuantity })
      .where(eq(cartItems.id, existingItem.id));
  } else {
    await db.insert(cartItems).values({
      cartId: cart.id,
      productId: product.id,
      quantity: nextQuantity,
    });
  }

  return getCart(userId);
}

export async function updateItemQuantity(
  userId: string,
  itemId: string,
  quantity: number
): Promise<CartDto> {
  const cart = await getOrCreateCart(userId);

  const existingItem = await db.query.cartItems.findFirst({
    where: and(eq(cartItems.id, itemId), eq(cartItems.cartId, cart.id)),
    with: {
      product: true,
    },
  });

  if (!existingItem) {
    throw new AppError('Cart item not found', 404);
  }

  if (quantity > existingItem.product.stock) {
    throw new AppError(
      `Insufficient stock for "${existingItem.product.name}". Available: ${existingItem.product.stock}`,
      400
    );
  }

  await db
    .update(cartItems)
    .set({ quantity })
    .where(and(eq(cartItems.id, itemId), eq(cartItems.cartId, cart.id)));

  return getCart(userId);
}

export async function removeItem(
  userId: string,
  itemId: string
): Promise<CartDto> {
  const cart = await getOrCreateCart(userId);

  const [deleted] = await db
    .delete(cartItems)
    .where(and(eq(cartItems.id, itemId), eq(cartItems.cartId, cart.id)))
    .returning();

  if (!deleted) {
    throw new AppError('Cart item not found', 404);
  }

  return getCart(userId);
}

export async function clearCart(userId: string): Promise<CartDto> {
  const cart = await getOrCreateCart(userId);
  await db.delete(cartItems).where(eq(cartItems.cartId, cart.id));
  return getCart(userId);
}
