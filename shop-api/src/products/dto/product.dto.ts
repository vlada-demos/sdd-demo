import type { Persisted } from '@shop/mongo-utils';
import type { Product, ProductStatus } from '../schemas/product.schema';

export interface ProductDto {
  id: string;
  title: string;
  description: string;
  priceCents: number;
  status: ProductStatus;
  sellerRating: number;
  createdAt: string;
}

export interface ProductPageDto {
  items: ProductDto[];
  nextCursor: string | null;
}

export function toProductDto(product: Persisted<Product>): ProductDto {
  return {
    id: product._id.toString(),
    title: product.title,
    description: product.description,
    priceCents: product.priceCents,
    status: product.status,
    sellerRating: product.sellerRating,
    createdAt: product.createdAt.toISOString(),
  };
}
