import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { ValidationPipe, Logger } from '@nestjs/common';
import { join } from 'path';
import { AppModule } from './app.module';

async function bootstrap() {
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  // Enable CORS so the React Vite dev server (localhost:5173) can connect seamlessly
  app.enableCors({
    origin: true,
    credentials: true,
    exposedHeaders: ['x-request-id', 'x-response-time'],
  });

  // Set global API prefix
  app.setGlobalPrefix('api');

  // 4. Global Pipe: ValidationPipe (class-validator + class-transformer)
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // Strips non-whitelisted properties
      forbidNonWhitelisted: true, // Throws error if non-whitelisted properties are present
      transform: true, // Automatically transforms payloads to DTO instances
      transformOptions: {
        enableImplicitConversion: false,
      },
    }),
  );

  // Serve static assets for the e-commerce frontend
  app.useStaticAssets(join(__dirname, '..', 'public'));

  const port = process.env.PORT || 3000;
  await app.listen(port, '0.0.0.0');
  logger.log(`Blush & Bloom E-Commerce is running on: http://0.0.0.0:${port}`);
  logger.log(`NestJS Complete Request Flow (Middleware -> Guard -> Interceptor -> Pipe -> Controller/Service -> Interceptor -> ExceptionFilter) is ACTIVE.`);
}
bootstrap();
