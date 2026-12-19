import {
  MiddlewareConsumer,
  Module,
  NestModule,
  RequestMethod,
} from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { DatabaseModule } from './database/database.module';
import { CategoriesModule } from './categories/categories.module';
import { ProductsModule } from './products/products.module';
import { CartModule } from './cart/cart.module';
import { ReviewsModule } from './reviews/reviews.module';
import { NewsletterModule } from './newsletter/newsletter.module';
import { OrdersModule } from './orders/orders.module';
import { HealthModule } from './health/health.module';

// NestJS Request Flow Components
import { LoggerMiddleware } from './common/middleware/logger.middleware';
import { RolesGuard } from './common/guards/roles.guard';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    DatabaseModule,
    CategoriesModule,
    ProductsModule,
    CartModule,
    ReviewsModule,
    NewsletterModule,
    OrdersModule,
    HealthModule,
  ],
  providers: [
    // 2. Global Guard: RolesGuard
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
    // 3 & 6. Global Interceptor: LoggingInterceptor (Pre and Post Controller Handler)
    {
      provide: APP_INTERCEPTOR,
      useClass: LoggingInterceptor,
    },
    // 6. Global Interceptor: TransformInterceptor (Standardized API response formatting)
    {
      provide: APP_INTERCEPTOR,
      useClass: TransformInterceptor,
    },
    // 7. Global Exception Filter: AllExceptionsFilter (Standardized error response)
    {
      provide: APP_FILTER,
      useClass: AllExceptionsFilter,
    },
  ],
})
export class AppModule implements NestModule {
  // 1. Global / Module Middleware: LoggerMiddleware
  configure(consumer: MiddlewareConsumer): void {
    consumer
      .apply(LoggerMiddleware)
      .forRoutes({ path: '*', method: RequestMethod.ALL });
  }
}
