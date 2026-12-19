import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { CartService } from './cart.service';
import { AddToCartDto } from './dto/add-to-cart.dto';
import { UpdateCartItemDto } from './dto/update-cart-item.dto';
import { ApplyPromoDto } from './dto/apply-promo.dto';
import { PositiveIdPipe } from '../common/pipes/positive-id.pipe';
import { Public } from '../common/decorators/public.decorator';

@Public()
@Controller('cart')
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Get()
  getCart() {
    return this.cartService.getCart();
  }

  @Post('items')
  addItem(@Body() body: AddToCartDto) {
    return this.cartService.addItem(
      body.productId,
      body.quantity ?? 1,
      body.edition ?? 'Standard Edition',
      body.extraPrice ?? 0,
    );
  }

  @Patch('items/:productId')
  updateItem(
    @Param('productId', PositiveIdPipe) productId: number,
    @Body() body: UpdateCartItemDto,
  ) {
    return this.cartService.updateItem(productId, body.quantity, body.edition);
  }

  @Patch('item/:itemId')
  updateItemById(
    @Param('itemId', PositiveIdPipe) itemId: number,
    @Body() body: UpdateCartItemDto,
  ) {
    return this.cartService.updateItemById(itemId, body.quantity);
  }

  @Delete('items/:productId')
  removeItem(
    @Param('productId', PositiveIdPipe) productId: number,
    @Query('edition') edition?: string,
  ) {
    return this.cartService.removeItem(productId, edition);
  }

  @Delete('item/:itemId')
  removeItemById(@Param('itemId', PositiveIdPipe) itemId: number) {
    return this.cartService.removeItemById(itemId);
  }

  @Post('promo')
  applyPromo(@Body() body: ApplyPromoDto) {
    return this.cartService.applyPromo(body.code);
  }

  @Delete('promo')
  removePromo() {
    return this.cartService.removePromo();
  }

  @Delete()
  clear() {
    return this.cartService.clear();
  }
}
