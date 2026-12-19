import 'reflect-metadata';
import AppDataSource from './data-source';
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

async function runSeed() {
  await AppDataSource.initialize();
  console.log('Connected to PostgreSQL. Running idempotent seed...');

  try {
    const categoryRepo = AppDataSource.getRepository(Category);
    const productRepo = AppDataSource.getRepository(Product);
    const promoRepo = AppDataSource.getRepository(PromoCode);
    const cartRepo = AppDataSource.getRepository(Cart);
    const reviewRepo = AppDataSource.getRepository(Review);

    if ((await categoryRepo.count()) === 0) {
      await categoryRepo.save(SEED_CATEGORIES.map((c) => categoryRepo.create(c)));
      console.log(`Seeded ${SEED_CATEGORIES.length} categories.`);
    }

    if ((await productRepo.count()) === 0) {
      for (const p of SEED_PRODUCTS) {
        await productRepo.save(productRepo.create(p));
      }
      console.log(`Seeded ${SEED_PRODUCTS.length} products.`);
    }

    for (const promo of SEED_PROMO_CODES) {
      const exists = await promoRepo.findOne({ where: { code: promo.code } });
      if (!exists) {
        await promoRepo.save(promoRepo.create(promo));
        console.log(`Seeded promo code ${promo.code}.`);
      }
    }

    const defaultCart = await cartRepo.findOne({ where: { id: 'default' } });
    if (!defaultCart) {
      await cartRepo.save(cartRepo.create({ id: 'default', promoCode: null }));
      console.log('Created default cart.');
    }

    if ((await reviewRepo.count()) === 0) {
      for (const r of SEED_REVIEWS) {
        await reviewRepo.save(reviewRepo.create(r));
      }
      console.log(`Seeded ${SEED_REVIEWS.length} reviews.`);
    }

    console.log('Seeding completed successfully.');
  } finally {
    await AppDataSource.destroy();
  }
}

runSeed().catch((err) => {
  console.error('Database seed failed:', err);
  process.exit(1);
});
