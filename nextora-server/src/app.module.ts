import { AuthenticationModule } from '@nestjs/authentication';
import { Module, StandardSchemaValidationPipe } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD, APP_PIPE } from '@nestjs/core';
import { LogMailTransport, MailModule, SmtpTransport } from '@nestjs/mail';
import {
  minutes,
  normalizeIp,
  ThrottlerGuard,
  ThrottlerModule,
} from '@nestjs/throttler';
import { TypeOrmModule } from '@nestjs/typeorm';
import { accountEmail } from './modules/auth/account-email.js';
import { AuthModule } from './modules/auth/auth.module.js';
import { envSchema, type Env } from './config/env.js';
import { buildDataSourceOptions } from './database/data-source-options.js';
import { HealthModule } from './modules/health/health.module.js';
import { ProfileModule } from './modules/profile/profile.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      validationSchema: envSchema,
    }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<Env, true>) => ({
        ...buildDataSourceOptions({
          host: config.get('DB_HOST', { infer: true }),
          port: config.get('DB_PORT', { infer: true }),
          username: config.get('DB_USERNAME', { infer: true }),
          password: config.get('DB_PASSWORD', { infer: true }),
          database: config.get('DB_NAME', { infer: true }),
          logging: config.get('DB_LOGGING', { infer: true }),
        }),
        autoLoadEntities: true,
      }),
    }),
    ThrottlerModule.forRoot([
      // Per IP address, on every route.
      { name: 'default', ttl: minutes(1), limit: 100 },
      // Per address and IP address, wherever a body names an account. A limit
      // per IP address alone is too coarse for sign-in: an office or a mobile
      // carrier puts many people behind one address, so it cannot be low
      // enough to stop one client guessing at one account.
      {
        name: 'account',
        ttl: minutes(15),
        limit: 5,
        skipIf: (context) => !accountEmail(context.switchToHttp().getRequest()),
        getTracker: (req) => `${accountEmail(req)}|${normalizeIp(req.ip)}`,
      },
    ]),
    MailModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<Env, true>) => {
        const smtpUrl = config.get('SMTP_URL', { infer: true });
        return {
          // Without SMTP_URL the whole mail, link included, goes to the
          // application log, which is what development wants.
          transport: smtpUrl
            ? new SmtpTransport({ url: smtpUrl })
            : new LogMailTransport(),
          from: config.get('MAIL_FROM', { infer: true }),
        };
      },
    }),
    AuthenticationModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<Env, true>) => {
        const webApp = config.get('CORS_ORIGIN', { infer: true });
        return {
          session: {
            absoluteTtl: '14d',
            idleTtl: '3d',
            // The web app runs on another origin than the API, so its pages
            // need to be allowed to use the session cookie for unsafe requests.
            trustedOrigins: [webApp],
          },
          // The page that receives ?token=…, asks for a new password and posts
          // both back. It lives in the web app, not here.
          passwordReset: { url: `${webApp}/reset-password` },
        };
      },
    }),
    AuthModule,
    ProfileModule,
    HealthModule,
  ],
  providers: [
    // Without it the Zod schemas on @Body() are types and nothing more: no
    // request body would actually be checked.
    { provide: APP_PIPE, useValue: new StandardSchemaValidationPipe() },
    // Global guards run in module order and this is the root module, so the
    // throttler runs before authentication: a guessed credential costs a
    // request from the limit rather than only earning a 401.
    { provide: APP_GUARD, useClass: ThrottlerGuard },
  ],
})
export class AppModule {}
