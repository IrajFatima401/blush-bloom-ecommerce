import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { CartService } from '../cart/cart.service';
import { Cart } from '../cart/entities/cart.entity';
import { CartItem } from '../cart/entities/cart-item.entity';
import { Order, OrderStatus } from './entities/order.entity';
import { OrderItem } from './entities/order-item.entity';
import { CreateOrderDto } from './dto/create-order.dto';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,
    private readonly cartService: CartService,
    private readonly dataSource: DataSource,
  ) {}

  async findAll(): Promise<Order[]> {
    return this.orderRepository.find({
      relations: { items: true },
      order: { createdAt: 'DESC', id: 'DESC' },
    });
  }

  async findOne(id: number): Promise<Order> {
    const order = await this.orderRepository.findOne({
      where: { id },
      relations: { items: true },
    });
    if (!order) {
      throw new NotFoundException(`Order ${id} was not found`);
    }
    return order;
  }

  async checkoutFromCart(dto: CreateOrderDto): Promise<Order> {
    const cartSummary = await this.cartService.getCart();
    if (!cartSummary.items.length) {
      throw new BadRequestException('Cannot place an order with an empty cart');
    }

    return this.dataSource.transaction(async (manager) => {
      const orderRepo = manager.getRepository(Order);
      const cartRepo = manager.getRepository(Cart);
      const cartItemRepo = manager.getRepository(CartItem);

      const order = orderRepo.create({
        customerName: dto.customerName,
        customerEmail: dto.customerEmail,
        shippingAddress: dto.shippingAddress,
        status: 'confirmed',
        promoCode: cartSummary.promoCode,
        subtotal: cartSummary.subtotal,
        discount: cartSummary.discount,
        deliveryFee: cartSummary.deliveryFee,
        total: cartSummary.total,
        items: cartSummary.items.map((item) => {
          const orderItem = new OrderItem();
          orderItem.productId = item.productId;
          orderItem.productName = item.name;
          orderItem.edition = item.edition;
          orderItem.unitPrice = item.unitPrice;
          orderItem.quantity = item.quantity;
          orderItem.lineTotal = item.lineTotal;
          return orderItem;
        }),
      });

      const savedOrder = await orderRepo.save(order);

      // Atomically clear the cart inside the same PostgreSQL transaction
      await cartItemRepo.delete({ cartId: CartService.DEFAULT_CART_ID });
      await cartRepo.update(
        { id: CartService.DEFAULT_CART_ID },
        { promoCode: null },
      );

      return savedOrder;
    });
  }

  async updateStatus(id: number, status: OrderStatus): Promise<Order> {
    const order = await this.findOne(id);
    order.status = status;
    return this.orderRepository.save(order);
  }
}
