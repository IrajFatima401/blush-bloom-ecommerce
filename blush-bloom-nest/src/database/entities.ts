import { Category } from '../categories/entities/category.entity';
import { Product } from '../products/entities/product.entity';
import { PromoCode } from '../cart/entities/promo-code.entity';
import { Cart } from '../cart/entities/cart.entity';
import { CartItem } from '../cart/entities/cart-item.entity';
import { Review } from '../reviews/entities/review.entity';
import { NewsletterSubscriber } from '../newsletter/entities/newsletter-subscriber.entity';
import { Order } from '../orders/entities/order.entity';
import { OrderItem } from '../orders/entities/order-item.entity';

export const DATABASE_ENTITIES = [
  Category,
  Product,
  PromoCode,
  Cart,
  CartItem,
  Review,
  NewsletterSubscriber,
  Order,
  OrderItem,
];
