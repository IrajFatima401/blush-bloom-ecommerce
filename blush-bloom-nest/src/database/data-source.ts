import 'dotenv/config';
import { DataSource, DataSourceOptions } from 'typeorm';
import { DATABASE_ENTITIES } from './entities';

export function buildDataSourceOptions(): DataSourceOptions {
  const isSslEnabled = process.env.DB_SSL === 'true';
  const databaseUrl = process.env.DATABASE_URL;

  const baseOptions: Partial<DataSourceOptions> = {
    type: 'postgres',
    entities: DATABASE_ENTITIES,
    migrations: [__dirname + '/migrations/*{.ts,.js}'],
    synchronize: process.env.DB_SYNCHRONIZE !== 'false',
    logging: process.env.DB_LOGGING === 'true',
    ssl: isSslEnabled ? { rejectUnauthorized: false } : false,
  };

  if (databaseUrl) {
    return {
      ...baseOptions,
      type: 'postgres',
      url: databaseUrl,
    };
  }

  return {
    ...baseOptions,
    type: 'postgres',
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 5432,
    username: process.env.DB_USERNAME || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    database: process.env.DB_NAME || 'blush_bloom',
  };
}

const AppDataSource = new DataSource(buildDataSourceOptions());

export default AppDataSource;
