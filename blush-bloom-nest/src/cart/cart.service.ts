import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProductsService } from '../products/products.service';
import { Cart } from './entities/cart.entity';
import { CartItem } from './entities/cart-item.entity';
import { PromoCode } from './entities/promo-code.entity';

export interface CartResponse {
  items: {
    id: number;
    productId: number;
    name: string;
    category: string;
    categoryId: string;
    emoji: string;
    color: string;
    edition: string;
    extraPrice: number;
    price: number;
    unitPrice: number;
    quantity: number;
    lineTotal: number;
  }[];
  itemCount: number;
  subtotal: number;
  promoCode: string | null;
  discountPercent: number;
  discount: number;
  deliveryFee: number;
  total: number;
  freeDeliveryThreshold: number;
  freeDeliveryRemaining: number;
}

@Injectable()
export class CartService {
  static readonly DEFAULT_CART_ID = 'default';
  static readonly FREE_DELIVERY_ABOVE = 3000;
  static readonly DELIVERY_FEE = 250;

  constructor(
    @InjectRepository(Cart)
    private readonly cartRepository: Repository<Cart>,
    @InjectRepository(CartItem)
    private readonly cartItemRepository: Repository<CartItem>,
    @InjectRepository(PromoCode)
    private readonly promoCodeRepository: Repository<PromoCode>,
    private readonly productsService: ProductsService,
  ) {}

  async getOrCreateCart(cartId = CartService.DEFAULT_CART_ID): Promise<Cart> {
    let cart = await this.cartRepository.findOne({
      where: { id: cartId },
      relations: {
        promo: true,
        items: {
          product: {
            categoryEntity: true,
          },
        },
      },
      order: {
        items: {
          id: 'ASC',
        },
      },
    });

    if (!cart) {
      cart = this.cartRepository.create({
        id: cartId,
        promoCode: null,
        promo: null,
        items: [],
      });
      await this.cartRepository.save(cart);
    }

    return cart;
  }

  async getCart(cartId = CartService.DEFAULT_CART_ID): Promise<CartResponse> {
    const cart = await this.getOrCreateCart(cartId);

    const items = (cart.items ?? [])
      .filter((item) => item.product)
      .map((item) => {
        const basePrice = Number(item.product.price);
        const extraPrice = Number(item.extraPrice ?? 0);
        const unitPrice = basePrice + extraPrice;
        return {
          id: item.id,
          productId: item.productId,
          name: item.product.name,
          category: item.product.categoryEntity?.name ?? item.product.categoryId,
          categoryId: item.product.categoryId,
          emoji: item.product.emoji,
          color: item.product.color,
          edition: item.edition || 'Standard Edition',
          extraPrice,
          price: basePrice,
          unitPrice,
          quantity: item.quantity,
          lineTotal: unitPrice * item.quantity,
        };
      });

    const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
    const subtotal = items.reduce((sum, i) => sum + i.lineTotal, 0);
    const percent =
      cart.promo && cart.promo.isActive ? cart.promo.discountPercent : 0;
    const discount = Math.round((subtotal * percent) / 100);
    const deliveryFee =
      subtotal === 0 || subtotal >= CartService.FREE_DELIVERY_ABOVE
        ? 0
        : CartService.DELIVERY_FEE;

    return {
      items,
      itemCount,
      subtotal,
      promoCode: cart.promo && cart.promo.isActive ? cart.promo.code : null,
      discountPercent: percent,
      discount,
      deliveryFee,
      total: subtotal - discount + deliveryFee,
      freeDeliveryThreshold: CartService.FREE_DELIVERY_ABOVE,
      freeDeliveryRemaining: Math.max(
        CartService.FREE_DELIVERY_ABOVE - subtotal,
        0,
      ),
    };
  }

  async addItem(
    productId: number,
    quantity: number,
    edition = 'Standard Edition',
    extraPrice = 0,
    cartId = CartService.DEFAULT_CART_ID,
  ): Promise<CartResponse> {
    await this.productsService.findEntityOrFail(productId); // throws 404 if not found
    this.assertQuantity(quantity);

    const cleanEdition = (edition || 'Standard Edition').trim();
    const cleanExtra = Number(extraPrice) || 0;

    await this.getOrCreateCart(cartId);

    const existing = await this.cartItemRepository.findOne({
      where: { cartId, productId, edition: cleanEdition },
    });

    if (existing) {
      existing.quantity = Math.min(10, existing.quantity + quantity);
      existing.extraPrice = cleanExtra;
      await this.cartItemRepository.save(existing);
    } else {
      const item = this.cartItemRepository.create({
        cartId,
        productId,
        edition: cleanEdition,
        extraPrice: cleanExtra,
        quantity,
      });
      await this.cartItemRepository.save(item);
    }

    return this.getCart(cartId);
  }

  async updateItem(
    productId: number,
    quantity: number,
    edition?: string,
    cartId = CartService.DEFAULT_CART_ID,
  ): Promise<CartResponse> {
    const whereClause = edition
      ? { cartId, productId, edition: edition.trim() }
      : { cartId, productId };

    const existing = await this.cartItemRepository.findOne({
      where: whereClause,
      order: { id: 'ASC' },
    });

    if (!existing) {
      throw new BadRequestException('That product is not in your cart');
    }

    if (quantity < 1) {
      await this.cartItemRepository.delete({ id: existing.id });
      return this.getCart(cartId);
    }

    this.assertQuantity(quantity);
    existing.quantity = quantity;
    await this.cartItemRepository.save(existing);
    return this.getCart(cartId);
  }

  async updateItemById(
    itemId: number,
    quantity: number,
    cartId = CartService.DEFAULT_CART_ID,
  ): Promise<CartResponse> {
    const existing = await this.cartItemRepository.findOne({
      where: { id: itemId, cartId },
    });

    if (!existing) {
      throw new BadRequestException('That cart item was not found');
    }

    if (quantity < 1) {
      await this.cartItemRepository.delete({ id: existing.id });
      return this.getCart(cartId);
    }

    this.assertQuantity(quantity);
    existing.quantity = quantity;
    await this.cartItemRepository.save(existing);
    return this.getCart(cartId);
  }

  async removeItem(
    productId: number,
    edition?: string,
    cartId = CartService.DEFAULT_CART_ID,
  ): Promise<CartResponse> {
    if (edition) {
      await this.cartItemRepository.delete({
        cartId,
        productId,
        edition: edition.trim(),
      });
    } else {
      await this.cartItemRepository.delete({ cartId, productId });
    }
    return this.getCart(cartId);
  }

  async removeItemById(
    itemId: number,
    cartId = CartService.DEFAULT_CART_ID,
  ): Promise<CartResponse> {
    await this.cartItemRepository.delete({ id: itemId, cartId });
    return this.getCart(cartId);
  }

  async applyPromo(
    code: string,
    cartId = CartService.DEFAULT_CART_ID,
  ): Promise<CartResponse> {
    const normalised = (code ?? '').trim().toUpperCase();
    const promo = await this.promoCodeRepository.findOne({
      where: { code: normalised, isActive: true },
    });

    if (!promo) {
      throw new BadRequestException('Sorry, that promo code is not valid');
    }

    const cart = await this.getOrCreateCart(cartId);
    cart.promoCode = promo.code;
    cart.promo = promo;
    await this.cartRepository.save(cart);
    return this.getCart(cartId);
  }

  async removePromo(
    cartId = CartService.DEFAULT_CART_ID,
  ): Promise<CartResponse> {
    await this.getOrCreateCart(cartId);
    await this.cartRepository.update({ id: cartId }, { promoCode: null });
    return this.getCart(cartId);
  }

  async clear(cartId = CartService.DEFAULT_CART_ID): Promise<CartResponse> {
    await this.getOrCreateCart(cartId);
    await this.cartItemRepository.delete({ cartId });
    await this.cartRepository.update({ id: cartId }, { promoCode: null });
    return this.getCart(cartId);
  }

  private assertQuantity(quantity: number) {
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
      throw new BadRequestException(
        'Quantity must be a whole number from 1 to 10',
      );
    }
  }
}
