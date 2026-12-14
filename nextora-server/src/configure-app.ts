import type { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Env } from './config/env.js';

/**
 * Everything the application needs beyond its modules, in one place so the e2e
 * specs run the same application main.ts starts. A defence configured only in
 * main.ts is a defence nothing tests.
 */
export function configureApp(app: INestApplication): void {
  const config = app.get(ConfigService<Env, true>);
  // One origin for three decisions: what CORS allows, whose pages may use the
  // session cookie (session.trustedOrigins), and what passes CSRF protection.
  // Let them drift apart and the web app gets a 403 on every POST.
  const corsOrigin = config.get('CORS_ORIGIN', { infer: true });

  app.setGlobalPrefix('api');
  app.enableCors({ origin: corsOrigin, credentials: true });
  app.enableCsrfProtection({ trustedOrigins: [corsOrigin] });
}
