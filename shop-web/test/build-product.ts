import type { Product } from '../src/shared/api/client';

export function buildProduct(overrides: Partial<Product> = {}): Product {
  return {
    id: 'p1',
    title: 'Desk Lamp',
    description: 'Warm light',
    priceCents: 4900,
    status: 'active',
    sellerRating: 4.5,
    createdAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}
