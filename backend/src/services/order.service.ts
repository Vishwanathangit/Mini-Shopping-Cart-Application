import { and, desc, eq, gte } from 'drizzle-orm';
import { db } from '../config/database';
import {
  cartItems,
  carts,
  orderItems,
  orders,
  products,
} from '../database/schema';
import type { OrderDto, OrderItemDto } from '../types/order.types';
import { AppError } from '../utils/app-error';

function toOrderItemDto(
  item: typeof orderItems.$inferSelect
): OrderItemDto {
  return {
    id: item.id,
    productId: item.productId,
    productName: item.productName,
    unitPrice: Number(item.unitPrice),
    quantity: item.quantity,
    subtotal: Number(item.subtotal),
  };
}

function toOrderDto(
  order: typeof orders.$inferSelect,
  items: (typeof orderItems.$inferSelect)[]
): OrderDto {
  return {
    id: order.id,
    userId: order.userId,
    totalAmount: Number(order.totalAmount),
    status: order.status,
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
    items: items.map(toOrderItemDto),
  };
}

export async function createOrderFromCart(userId: string): Promise<OrderDto> {
  return db.transaction(async (tx) => {
    const cart = await tx.query.carts.findFirst({
      where: eq(carts.userId, userId),
    });

    if (!cart) {
      throw new AppError('Cannot checkout with an empty cart', 400);
    }

    const currentCartItems = await tx.query.cartItems.findMany({
      where: eq(cartItems.cartId, cart.id),
      with: {
        product: true,
      },
    });

    if (currentCartItems.length === 0) {
      throw new AppError('Cannot checkout with an empty cart', 400);
    }

    const orderItemsToInsert: Array<{
      productId: string;
      productName: string;
      unitPrice: string;
      quantity: number;
      subtotal: string;
    }> = [];

    let totalAmount = 0;

    for (const item of currentCartItems) {
      if (item.quantity <= 0) {
        throw new AppError('Cart contains an invalid item quantity', 400);
      }

      if (item.product.stock < item.quantity) {
        throw new AppError(
          `Insufficient stock for "${item.product.name}". Available: ${item.product.stock}`,
          409
        );
      }

      // Optimistic stock guard prevents overselling under concurrent checkouts.
      const [updatedProduct] = await tx
        .update(products)
        .set({
          stock: item.product.stock - item.quantity,
        })
        .where(
          and(
            eq(products.id, item.productId),
            eq(products.stock, item.product.stock),
            gte(products.stock, item.quantity)
          )
        )
        .returning();

      if (!updatedProduct) {
        throw new AppError(
          `Stock changed for "${item.product.name}". Please review your cart and try again.`,
          409
        );
      }

      const unitPrice = Number(updatedProduct.price);
      const subtotal = Number((unitPrice * item.quantity).toFixed(2));
      totalAmount = Number((totalAmount + subtotal).toFixed(2));

      orderItemsToInsert.push({
        productId: updatedProduct.id,
        productName: updatedProduct.name,
        unitPrice: unitPrice.toFixed(2),
        quantity: item.quantity,
        subtotal: subtotal.toFixed(2),
      });
    }

    const [createdOrder] = await tx
      .insert(orders)
      .values({
        userId,
        totalAmount: totalAmount.toFixed(2),
        status: 'confirmed',
      })
      .returning();

    if (!createdOrder) {
      throw new AppError('Failed to create order', 500);
    }

    const insertedItems = await tx
      .insert(orderItems)
      .values(
        orderItemsToInsert.map((item) => ({
          ...item,
          orderId: createdOrder.id,
        }))
      )
      .returning();

    await tx.delete(cartItems).where(eq(cartItems.cartId, cart.id));

    return toOrderDto(createdOrder, insertedItems);
  });
}

export async function getUserOrders(userId: string): Promise<OrderDto[]> {
  const userOrders = await db.query.orders.findMany({
    where: eq(orders.userId, userId),
    with: {
      items: true,
    },
    orderBy: desc(orders.createdAt),
  });

  return userOrders.map((order) => toOrderDto(order, order.items));
}

export async function getOrderById(
  userId: string,
  orderId: string
): Promise<OrderDto> {
  const order = await db.query.orders.findFirst({
    where: eq(orders.id, orderId),
    with: {
      items: true,
    },
  });

  if (!order) {
    throw new AppError('Order not found', 404);
  }

  if (order.userId !== userId) {
    throw new AppError('You do not have permission to access this order', 403);
  }

  return toOrderDto(order, order.items);
}
