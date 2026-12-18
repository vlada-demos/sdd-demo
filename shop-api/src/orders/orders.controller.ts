import { Body, Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import { CurrentUserId } from '../auth/current-user-id.decorator';
import { FakeAuthGuard } from '../auth/fake-auth.guard';
import { CreateOrderDto } from './dto/create-order.dto';
import { ListOrdersQuery } from './dto/list-orders.query';
import type { OrderDto, OrderPageDto } from './dto/order.dto';
import { OrdersService } from './orders.service';

@Controller('orders')
@UseGuards(FakeAuthGuard)
export class OrdersController {
  constructor(private readonly orders: OrdersService) {}

  @Get()
  list(@CurrentUserId() userId: string, @Query() query: ListOrdersQuery): Promise<OrderPageDto> {
    return this.orders.listForUser(userId, query);
  }

  @Post()
  create(@CurrentUserId() userId: string, @Body() body: CreateOrderDto): Promise<OrderDto> {
    return this.orders.create(userId, body);
  }
}
