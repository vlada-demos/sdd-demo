import { Injectable } from '@nestjs/common';
import { ConflictError } from '@shop/errors';
import { Types } from 'mongoose';
import { ProductsService } from '../products/products.service';
import { CreateOrderDto, type CreateOrderItemDto } from './dto/create-order.dto';
import { ListOrdersQuery } from './dto/list-orders.query';
import { toOrderDto, type OrderDto, type OrderPageDto } from './dto/order.dto';
import { OrdersRepository } from './orders.repository';
import type { OrderItem } from './schemas/order.schema';

@Injectable()
export class OrdersService {
  constructor(
    private readonly orders: OrdersRepository,
    private readonly products: ProductsService,
  ) {}

  async listForUser(userId: string, { cursor, limit }: ListOrdersQuery): Promise<OrderPageDto> {
    const page = await this.orders.cursorPaginate({
      filter: { userId: new Types.ObjectId(userId) },
      sort: { createdAt: -1 },
      cursor,
      limit,
    });

    return { items: page.items.map(toOrderDto), nextCursor: page.nextCursor };
  }

  async create(userId: string, { items }: CreateOrderDto): Promise<OrderDto> {
    const order = await this.orders.create({
      userId: new Types.ObjectId(userId),
      items: await Promise.all(items.map((item) => this.priceItem(item))),
      status: 'pending',
    });

    return toOrderDto(order);
  }

  private async priceItem({ productId, qty }: CreateOrderItemDto): Promise<OrderItem> {
    const product = await this.products.getById(productId);
    if (product.status !== 'active') {
      throw new ConflictError('PRODUCT_UNAVAILABLE', `Product ${productId} is not available`);
    }
    return { productId: new Types.ObjectId(productId), qty, priceCents: product.priceCents };
  }
}
