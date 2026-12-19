import type { INestApplication } from '@nestjs/common';
import {
  Test,
  type TestingModule,
  type TestingModuleBuilder,
} from '@nestjs/testing';
import {
  ThrottlerStorage,
  type ThrottlerStorageService,
} from '@nestjs/throttler';
import type { Response } from 'supertest';
import type { App } from 'supertest/types.js';
import type { DataSource } from 'typeorm';
import { AppModule } from '../src/app.module.js';
import { configureApp } from '../src/configure-app.js';

// Everything the e2e specs share. They all need a running database:
// docker compose up -d

/** The password the specs sign up with. */
export const PASSWORD = 'river-stone-42';

/** A separate address per spec, so none of them spends another's rate limit. */
export const address = (spec: string) => `marko+${spec}@example.com`;

export interface TestApp {
  moduleRef: TestingModule;
  app: INestApplication<App>;
}

/**
 * The application as main.ts starts it, configureApp() included: a defence
 * configured only in main.ts is a defence nothing tests. `customize` is where a
 * spec replaces a provider, such as the mail transport.
 */
export async function bootstrapApp(
  customize: (builder: TestingModuleBuilder) => TestingModuleBuilder = (
    builder,
  ) => builder,
): Promise<TestApp> {
  const moduleRef = await customize(
    Test.createTestingModule({ imports: [AppModule] }),
  ).compile();

  const app = moduleRef.createNestApplication<INestApplication<App>>();
  configureApp(app);
  await app.init();

  return { moduleRef, app };
}

/**
 * The rate limits are counted for the lifetime of the app, which outlives every
 * spec, so sign-up's ten per hour would run out as specs were added.
 * onApplicationShutdown is the one public call that clears both the counters and
 * the hit timestamps that restore them; increment() starts the sweep it stops
 * again.
 */
export const resetThrottler = (moduleRef: TestingModule): void => {
  moduleRef
    .get<ThrottlerStorageService>(ThrottlerStorage)
    .onApplicationShutdown();
};

/**
 * CASCADE because the profile tables reference users: naming every table here
 * instead would make this grow a line per table added elsewhere.
 */
export const truncateAll = (dataSource: DataSource): Promise<unknown> =>
  dataSource.query('TRUNCATE users, sessions, email_tokens CASCADE');

/**
 * The session cookie is `Secure`, which superagent's jar will not store over
 * plain HTTP, so requests carry it by hand. That also keeps the tests on the
 * same cookie production sets, rather than a relaxed one.
 */
export const cookieOf = (response: Response): string =>
  (response.headers['set-cookie'] as unknown as string[])
    .map((cookie) => cookie.split(';')[0])
    .join('; ');
