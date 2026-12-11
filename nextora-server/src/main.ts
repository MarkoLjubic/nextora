import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import type { Env } from './config/env.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService<Env, true>);

  // One origin for three decisions: what CORS allows, whose pages may use the
  // session cookie (session.trustedOrigins), and what passes CSRF protection.
  // Let them drift apart and the web app gets a 403 on every POST.
  const corsOrigin = config.get('CORS_ORIGIN', { infer: true });

  app.setGlobalPrefix('api');
  app.enableCors({ origin: corsOrigin, credentials: true });
  app.enableCsrfProtection({ trustedOrigins: [corsOrigin] });

  const port = config.get('PORT', { infer: true });
  await app.listen(port);
  Logger.log(
    `Nextora API is running on http://localhost:${port}/api`,
    'Bootstrap',
  );
}

await bootstrap();
