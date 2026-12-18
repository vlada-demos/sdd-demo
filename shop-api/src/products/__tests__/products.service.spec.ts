import { NotFoundError } from '@shop/errors';
import { Types } from 'mongoose';
import type { ProductsRepository } from '../products.repository';
import { ProductsService } from '../products.service';

const product = {
  _id: new Types.ObjectId(),
  title: 'Desk Lamp',
  description: 'Warm light',
  priceCents: 4900,
  status: 'active' as const,
  sellerRating: 4.5,
  createdAt: new Date('2026-01-01T00:00:00.000Z'),
  deletedAt: null,
};

describe('ProductsService', () => {
  const repository = { findById: jest.fn(), cursorPaginate: jest.fn() };
  const service = new ProductsService(repository as unknown as ProductsRepository);

  beforeEach(() => jest.resetAllMocks());

  it('maps a product to its dto', async () => {
    repository.findById.mockResolvedValue(product);

    await expect(service.getById(product._id.toString())).resolves.toEqual({
      id: product._id.toString(),
      title: 'Desk Lamp',
      description: 'Warm light',
      priceCents: 4900,
      status: 'active',
      sellerRating: 4.5,
      createdAt: '2026-01-01T00:00:00.000Z',
    });
  });

  it('throws NotFoundError when the product is missing', async () => {
    repository.findById.mockResolvedValue(null);

    await expect(service.getById('missing')).rejects.toBeInstanceOf(NotFoundError);
  });

  it('passes the status filter to the repository', async () => {
    repository.cursorPaginate.mockResolvedValue({ items: [product], nextCursor: 'next' });

    const page = await service.list({ status: 'active', limit: 5 });

    expect(page.nextCursor).toBe('next');
    expect(repository.cursorPaginate).toHaveBeenCalledWith({
      filter: { status: 'active' },
      sort: { createdAt: -1 },
      cursor: undefined,
      limit: 5,
    });
  });
});
