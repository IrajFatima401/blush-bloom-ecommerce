import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { PositiveIdPipe } from '../common/pipes/positive-id.pipe';
import { Public } from '../common/decorators/public.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';

@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  // POST /api/orders - Checkout current cart inside a PostgreSQL transaction
  @Public()
  @Post()
  checkout(@Body() dto: CreateOrderDto) {
    return this.ordersService.checkoutFromCart(dto);
  }

  // GET /api/orders - Admin view of all orders
  @Roles(Role.ADMIN)
  @Get()
  findAll() {
    return this.ordersService.findAll();
  }

  // GET /api/orders/:id - View single order details
  @Public()
  @Get(':id')
  findOne(@Param('id', PositiveIdPipe) id: number) {
    return this.ordersService.findOne(id);
  }

  // PATCH /api/orders/:id/status - Admin order status update
  @Roles(Role.ADMIN)
  @Patch(':id/status')
  updateStatus(
    @Param('id', PositiveIdPipe) id: number,
    @Body() dto: UpdateOrderStatusDto,
  ) {
    return this.ordersService.updateStatus(id, dto.status);
  }
}
