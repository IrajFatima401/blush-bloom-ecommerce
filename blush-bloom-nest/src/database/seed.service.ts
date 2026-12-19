import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from '../categories/entities/category.entity';
import { Product } from '../products/entities/product.entity';
import { PromoCode } from '../cart/entities/promo-code.entity';
import { Cart } from '../cart/entities/cart.entity';
import { Review } from '../reviews/entities/review.entity';
import {
  SEED_CATEGORIES,
  SEED_PRODUCTS,
  SEED_PROMO_CODES,
  SEED_REVIEWS,
} from './seed-data';

@Injectable()
export class SeedService implements OnApplicationBootstrap {
  private readonly logger = new Logger(SeedService.name);

  constructor(
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
    @InjectRepository(PromoCode)
    private readonly promoCodeRepository: Repository<PromoCode>,
    @InjectRepository(Cart)
    private readonly cartRepository: Repository<Cart>,
    @InjectRepository(Review)
    private readonly reviewRepository: Repository<Review>,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    await this.seed();
  }

  async seed(): Promise<void> {
    // 1. Seed Categories
    const categoryCount = await this.categoryRepository.count();
    if (categoryCount === 0) {
      await this.categoryRepository.save(
        SEED_CATEGORIES.map((c) => this.categoryRepository.create(c)),
      );
      this.logger.log(`Seeded ${SEED_CATEGORIES.length} categories.`);
    }

    // 2. Seed Products (inserted in order so initial IDs are 1..8)
    const productCount = await this.productRepository.count();
    if (productCount === 0) {
      for (const item of SEED_PRODUCTS) {
        await this.productRepository.save(this.productRepository.create(item));
      }
      this.logger.log(`Seeded ${SEED_PRODUCTS.length} products.`);
    }

    // 3. Ensure all Seed Promo Codes exist (idempotent)
    for (const promo of SEED_PROMO_CODES) {
      const exists = await this.promoCodeRepository.findOne({
        where: { code: promo.code },
      });
      if (!exists) {
        await this.promoCodeRepository.save(
          this.promoCodeRepository.create(promo),
        );
        this.logger.log(`Seeded promo code ${promo.code}.`);
      }
    }

    // 4. Ensure default Cart exists
    const defaultCart = await this.cartRepository.findOne({
      where: { id: 'default' },
    });
    if (!defaultCart) {
      await this.cartRepository.save(
        this.cartRepository.create({ id: 'default', promoCode: null }),
      );
      this.logger.log('Created default cart.');
    }

    // 5. Seed Reviews
    const reviewCount = await this.reviewRepository.count();
    if (reviewCount === 0) {
      for (const item of SEED_REVIEWS) {
        await this.reviewRepository.save(this.reviewRepository.create(item));
      }
      this.logger.log(`Seeded ${SEED_REVIEWS.length} reviews.`);
    }
  }
}
