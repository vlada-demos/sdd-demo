import { ConflictError } from '@shop/errors';
import { Types } from 'mongoose';
import type { ProductsService } from '../../products/products.service';
import type { OrdersRepository } from '../orders.repository';
import { OrdersService } from '../orders.service';

describe('OrdersService', () => {
  const repository = { create: jest.fn(), cursorPaginate: jest.fn() };
  const products = { getById: jest.fn() };
  const service = new OrdersService(
    repository as unknown as OrdersRepository,
    products as unknown as ProductsService,
  );
  const userId = new Types.ObjectId().toString();
  const productId = new Types.ObjectId().toString();

  beforeEach(() => {
    jest.resetAllMocks();
    repository.create.mockImplementation((data: object) =>
      Promise.resolve({ ...data, _id: new Types.ObjectId(), createdAt: new Date() }),
    );
  });

  it('prices items from the product', async () => {
    products.getById.mockResolvedValue({ status: 'active', priceCents: 2500 });

    const order = await service.create(userId, { items: [{ productId, qty: 2 }] });

    expect(order).toMatchObject({
      userId,
      status: 'pending',
      items: [{ productId, qty: 2, priceCents: 2500 }],
    });
  });

  it('rejects archived products', async () => {
    products.getById.mockResolvedValue({ status: 'archived', priceCents: 2500 });

    await expect(
      service.create(userId, { items: [{ productId, qty: 1 }] }),
    ).rejects.toBeInstanceOf(ConflictError);
    expect(repository.create).not.toHaveBeenCalled();
  });
});
