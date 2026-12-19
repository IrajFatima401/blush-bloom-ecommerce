import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DATABASE_ENTITIES } from './entities';
import { SeedService } from './seed.service';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const databaseUrl = configService.get<string>('DATABASE_URL');
        const isSslEnabled = configService.get<string>('DB_SSL') === 'true';
        const synchronize =
          configService.get<string>('DB_SYNCHRONIZE', 'true') !== 'false';
        const logging = configService.get<string>('DB_LOGGING') === 'true';

        // Fly.io internal Postgres (.internal / .flycast) uses plain TCP without SSL,
        // whereas managed external Postgres (Render/Neon/Supabase) often requires SSL.
        const useSsl =
          isSslEnabled ||
          (Boolean(databaseUrl) &&
            !databaseUrl!.includes('.internal') &&
            !databaseUrl!.includes('.flycast') &&
            !databaseUrl!.includes('localhost') &&
            !databaseUrl!.includes('@postgres:'));

        const common = {
          type: 'postgres' as const,
          entities: DATABASE_ENTITIES,
          synchronize,
          logging,
          ssl: useSsl ? { rejectUnauthorized: false } : false,
        };

        if (databaseUrl) {
          return {
            ...common,
            url: databaseUrl,
          };
        }

        return {
          ...common,
          host: configService.get<string>('DB_HOST', 'localhost'),
          port: Number(configService.get<string>('DB_PORT', '5432')),
          username: configService.get<string>('DB_USERNAME', 'postgres'),
          password: configService.get<string>('DB_PASSWORD', 'postgres'),
          database: configService.get<string>('DB_NAME', 'blush_bloom'),
        };
      },
    }),
    TypeOrmModule.forFeature(DATABASE_ENTITIES),
  ],
  providers: [SeedService],
  exports: [TypeOrmModule, SeedService],
})
export class DatabaseModule {}
