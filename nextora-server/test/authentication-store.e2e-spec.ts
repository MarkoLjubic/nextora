import { AuthenticationStorage } from '@nestjs/authentication';
import { authenticationStoreContract } from '@nestjs/authentication/testing';
import { config as loadEnvFile } from 'dotenv';
import { DataSource } from 'typeorm';
import {
  EmailTokenEntity,
  SessionEntity,
} from '../src/modules/auth/authentication.entity.js';
import { TypeOrmAuthenticationStore } from '../src/modules/auth/typeorm-authentication.store.js';
import { envSchema } from '../src/config/env.js';
import { buildDataSourceOptions } from '../src/database/data-source-options.js';

// Needs the database running: docker compose up -d
//
// The cases come from @nestjs/authentication/testing: they are the package's
// own rules for the sessions and emailTokens contracts, including the races a
// store that reads and then writes cannot survive. The entities are passed as
// classes rather than through the dist glob, because this file imports the
// TypeScript ones and they must be the classes the metadata is built from.

const MAX_PENDING = 3;

/** The real store with a tiny cap, so the maxPending cases stay cheap. */
class CappedStore extends TypeOrmAuthenticationStore {
  protected override readonly maxPending = MAX_PENDING;
}

loadEnvFile({ quiet: true });
const env = envSchema.parse(process.env);

describe('TypeOrmAuthenticationStore (contract)', () => {
  let dataSource: DataSource;

  beforeAll(async () => {
    dataSource = new DataSource({
      ...buildDataSourceOptions({
        host: env.DB_HOST,
        port: env.DB_PORT,
        username: env.DB_USERNAME,
        password: env.DB_PASSWORD,
        database: env.DB_NAME,
        logging: false,
      }),
      entities: [SessionEntity, EmailTokenEntity],
      migrations: [],
    });
    await dataSource.initialize();
  });

  afterAll(async () => {
    await dataSource.destroy();
  });

  const cases = authenticationStoreContract(
    async () => {
      await dataSource.query('TRUNCATE sessions, email_tokens');
      const store = new CappedStore(dataSource, new AuthenticationStorage());
      return { sessions: store, emailTokens: store };
    },
    {
      contracts: ['sessions', 'emailTokens'],
      concurrent: true,
      maxPending: MAX_PENDING,
    },
  );

  for (const contractCase of cases) {
    it(contractCase.name, () => contractCase.run());
  }
});
