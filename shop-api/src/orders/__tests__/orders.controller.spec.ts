import { getModelToken } from '@nestjs/mongoose';
import { Types, type Model } from 'mongoose';
import request from 'supertest';
import { createTestApp, type TestApp } from '../../../test/create-test-app';
import { Product } from '../../products/schemas/product.schema';
import type { OrderDto, OrderPageDto } from '../dto/order.dto';
import { OrdersRepository } from '../orders.repository';

describe('OrdersController', () => {
  let testApp: TestApp;
  let productId: string;
  const userId = new Types.ObjectId().toString();

  beforeAll(async () => {
    testApp = await createTestApp();
    const model = testApp.app.get<Model<Product>>(getModelToken(Product.name));
    const product = await model.create({
      title: 'Desk Lamp',
      description: 'Warm light',
      priceCents: 4900,
      sellerRating: 4.5,
    });
    productId = product.id as string;
  });

  afterAll(() => testApp.close());

  const list = (user: string) =>
    request(testApp.app.getHttpServer()).get('/orders').set('x-user-id', user);
  const create = (body: object) =>
    request(testApp.app.getHttpServer()).post('/orders').set('x-user-id', userId).send(body);

  it('requires the x-user-id header', async () => {
    const response = await request(testApp.app.getHttpServer()).get('/orders').expect(403);

    expect(response.body).toMatchObject({ error: { code: 'USER_REQUIRED' } });
  });

  it('creates an order visible only to its owner and hides it once soft-deleted', async () => {
    const created = (await create({ items: [{ productId, qty: 2 }] }).expect(201)).body as OrderDto;

    expect(created).toMatchObject({
      userId,
      status: 'pending',
      items: [{ productId, qty: 2, priceCents: 4900 }],
    });

    const own = (await list(userId).expect(200)).body as OrderPageDto;
    const other = (await list(new Types.ObjectId().toString()).expect(200)).body as OrderPageDto;
    expect(own.items).toEqual([created]);
    expect(other.items).toEqual([]);

    await testApp.app.get(OrdersRepository).softDelete(created.id);
    const afterDelete = (await list(userId).expect(200)).body as OrderPageDto;
    expect(afterDelete.items).toEqual([]);
  });

  it.each([
    ['no items', { items: [] }],
    ['a null item', { items: [null] }],
    ['a zero quantity', { items: [{ productId: new Types.ObjectId().toString(), qty: 0 }] }],
  ])('rejects an order with %s', async (_label, body) => {
    const response = await create(body).expect(400);

    expect(response.body).toMatchObject({ error: { code: 'VALIDATION_FAILED' } });
  });

  it('returns 404 for an unknown product', async () => {
    const items = [{ productId: new Types.ObjectId().toString(), qty: 1 }];
    const response = await create({ items }).expect(404);

    expect(response.body).toMatchObject({ error: { code: 'PRODUCT_NOT_FOUND' } });
  });
});
