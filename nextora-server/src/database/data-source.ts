import { config as loadEnvFile } from 'dotenv';
import { DataSource } from 'typeorm';
import { envSchema } from '../config/env.js';
import { buildDataSourceOptions } from './data-source-options.js';

loadEnvFile({ quiet: true });

const env = envSchema.parse(process.env);

export default new DataSource({
  ...buildDataSourceOptions({
    host: env.DB_HOST,
    port: env.DB_PORT,
    username: env.DB_USERNAME,
    password: env.DB_PASSWORD,
    database: env.DB_NAME,
    logging: env.DB_LOGGING,
  }),
  // The CLI has no Nest container to collect entities from, so it globs the
  // compiled ones. The application gets them through TypeOrmModule.forFeature
  // and autoLoadEntities: with the glob in the shared options too, a run from
  // TypeScript registered every table twice, once per class.
  entities: ['dist/**/*.entity.js'],
});
