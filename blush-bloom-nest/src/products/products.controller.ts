import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Query,
  Body,
} from '@nestjs/common';
import { ProductsService } from './products.service';
import { QueryProductsDto } from './dto/query-products.dto';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { PositiveIdPipe } from '../common/pipes/positive-id.pipe';
import { Public } from '../common/decorators/public.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';

@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  // GET /api/products?category=beauty&search=rose&sort=price-asc&maxPrice=3000 (Public access)
  @Public()
  @Get()
  findAll(@Query() query: QueryProductsDto) {
    return this.productsService.findAll(
      query.category,
      query.search,
      query.sort,
      query.maxPrice,
    );
  }

  // GET /api/products/:id (Public access, uses PositiveIdPipe to validate positive integer)
  @Public()
  @Get(':id')
  findOne(@Param('id', PositiveIdPipe) id: number) {
    return this.productsService.findOne(id);
  }

  // POST /api/products (Protected: Requires Role.ADMIN)
  @Roles(Role.ADMIN)
  @Post()
  create(@Body() createProductDto: CreateProductDto) {
    return this.productsService.create(createProductDto);
  }

  // PATCH /api/products/:id (Protected: Requires Role.ADMIN)
  @Roles(Role.ADMIN)
  @Patch(':id')
  update(
    @Param('id', PositiveIdPipe) id: number,
    @Body() updateProductDto: UpdateProductDto,
  ) {
    return this.productsService.update(id, updateProductDto);
  }

  // DELETE /api/products/:id (Protected: Requires Role.ADMIN)
  @Roles(Role.ADMIN)
  @Delete(':id')
  remove(@Param('id', PositiveIdPipe) id: number) {
    return this.productsService.remove(id);
  }
}
