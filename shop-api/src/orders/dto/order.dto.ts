import type { Persisted } from '@shop/mongo-utils';
import type { Order, OrderStatus } from '../schemas/order.schema';

export interface OrderItemDto {
  productId: string;
  qty: number;
  priceCents: number;
}

export interface OrderDto {
  id: string;
  userId: string;
  items: OrderItemDto[];
  status: OrderStatus;
  createdAt: string;
}

export interface OrderPageDto {
  items: OrderDto[];
  nextCursor: string | null;
}

export function toOrderDto(order: Persisted<Order>): OrderDto {
  return {
    id: order._id.toString(),
    userId: order.userId.toString(),
    items: order.items.map((item) => ({
      productId: item.productId.toString(),
      qty: item.qty,
      priceCents: item.priceCents,
    })),
    status: order.status,
    createdAt: order.createdAt.toISOString(),
  };
}
