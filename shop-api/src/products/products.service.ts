import { Injectable } from '@nestjs/common';
import { NotFoundError } from '@shop/errors';
import { ListProductsQuery } from './dto/list-products.query';
import { toProductDto, type ProductDto, type ProductPageDto } from './dto/product.dto';
import { ProductsRepository } from './products.repository';

@Injectable()
export class ProductsService {
  constructor(private readonly products: ProductsRepository) {}

  async list({ status, cursor, limit }: ListProductsQuery): Promise<ProductPageDto> {
    const page = await this.products.cursorPaginate({
      filter: status ? { status } : {},
      sort: { createdAt: -1 },
      cursor,
      limit,
    });

    return { items: page.items.map(toProductDto), nextCursor: page.nextCursor };
  }

  async getById(id: string): Promise<ProductDto> {
    const product = await this.products.findById(id);
    if (!product) {
      throw new NotFoundError('PRODUCT_NOT_FOUND', `Product ${id} not found`);
    }
    return toProductDto(product);
  }
}
