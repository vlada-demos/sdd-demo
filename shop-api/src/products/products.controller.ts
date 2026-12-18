import { Controller, Get, Param, Query } from '@nestjs/common';
import { ListProductsQuery } from './dto/list-products.query';
import type { ProductDto, ProductPageDto } from './dto/product.dto';
import { ProductsService } from './products.service';

@Controller('products')
export class ProductsController {
  constructor(private readonly products: ProductsService) {}

  @Get()
  list(@Query() query: ListProductsQuery): Promise<ProductPageDto> {
    return this.products.list(query);
  }

  @Get(':id')
  getById(@Param('id') id: string): Promise<ProductDto> {
    return this.products.getById(id);
  }
}
