import { getModelToken } from '@nestjs/mongoose';
import type { Model } from 'mongoose';
import request from 'supertest';
import { createTestApp, type TestApp } from '../../../test/create-test-app';
import type { ProductDto, ProductPageDto } from '../dto/product.dto';
import { ProductsRepository } from '../products.repository';
import { Product } from '../schemas/product.schema';

describe('ProductsController', () => {
  let testApp: TestApp;
  let model: Model<Product>;

  beforeAll(async () => {
    testApp = await createTestApp();
    model = testApp.app.get<Model<Product>>(getModelToken(Product.name));
  });

  afterAll(() => testApp.close());

  beforeEach(async () => {
    await model.deleteMany({});
    await model.insertMany(
      Array.from({ length: 5 }, (_, index) => ({
        title: `Product ${index}`,
        description: 'A product',
        priceCents: 1000 + index,
        status: index === 4 ? 'archived' : 'active',
        sellerRating: 4,
        createdAt: new Date(Date.UTC(2026, 0, 1 + Math.floor(index / 2))),
      })),
    );
  });

  const list = (query: Record<string, string | number> = {}) =>
    request(testApp.app.getHttpServer()).get('/products').query(query);

  it('walks every page without gaps or duplicates', async () => {
    const titles: string[] = [];
    let cursor: string | null = null;
    let pages = 0;

    do {
      const response = await list({ limit: 2, ...(cursor ? { cursor } : {}) }).expect(200);
      const page = response.body as ProductPageDto;
      titles.push(...page.items.map((item) => item.title));
      cursor = page.nextCursor;
      pages += 1;
    } while (cursor);

    expect(pages).toBe(3);
    expect(titles).toEqual(['Product 4', 'Product 3', 'Product 2', 'Product 1', 'Product 0']);
  });

  it('filters by status', async () => {
    const response = await list({ status: 'archived' }).expect(200);
    const page = response.body as ProductPageDto;

    expect(page.items.map((item) => item.title)).toEqual(['Product 4']);
    expect(page.nextCursor).toBeNull();
  });

  it('rejects an unknown status', async () => {
    const response = await list({ status: 'draft' }).expect(400);

    expect(response.body).toEqual({
      error: { code: 'VALIDATION_FAILED', message: expect.stringContaining('status') },
    });
  });

  it.each(['garbage', Buffer.from('["x","y"]').toString('base64url')])(
    'rejects the malformed cursor %s',
    async (cursor) => {
      const response = await list({ cursor }).expect(400);

      expect(response.body).toEqual({
        error: { code: 'INVALID_CURSOR', message: 'Cursor is invalid' },
      });
    },
  );

  it('returns a product by id', async () => {
    const product = await model.findOne({ title: 'Product 1' }).orFail();

    const response = await request(testApp.app.getHttpServer())
      .get(`/products/${product.id}`)
      .expect(200);

    expect(response.body as ProductDto).toMatchObject({ title: 'Product 1', priceCents: 1001 });
  });

  it('hides soft-deleted products', async () => {
    const product = await model.findOne({ title: 'Product 1' }).orFail();
    await expect(
      testApp.app.get(ProductsRepository).softDelete(product.id as string),
    ).resolves.toBe(true);

    const response = await request(testApp.app.getHttpServer())
      .get(`/products/${product.id}`)
      .expect(404);
    const page = (await list()).body as ProductPageDto;

    expect(response.body).toMatchObject({ error: { code: 'PRODUCT_NOT_FOUND' } });
    expect(page.items).toHaveLength(4);
  });

  it('returns 404 for a malformed id', async () => {
    await request(testApp.app.getHttpServer()).get('/products/nope').expect(404);
  });
});
