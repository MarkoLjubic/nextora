import { AuthenticationModule } from '@nestjs/authentication';
import { Module, StandardSchemaValidationPipe } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_PIPE } from '@nestjs/core';
import { LogMailTransport, MailModule, SmtpTransport } from '@nestjs/mail';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module.js';
import { envSchema, type Env } from './config/env.js';
import { buildDataSourceOptions } from './database/data-source-options.js';
import { HealthModule } from './health/health.module.js';
import { UsersModule } from './users/users.module.js';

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
    UsersModule,
    AuthModule,
    HealthModule,
  ],
  providers: [
    // Without it the Zod schemas on @Body() are types and nothing more: no
    // request body would actually be checked.
    { provide: APP_PIPE, useValue: new StandardSchemaValidationPipe() },
  ],
})
export class AppModule {}
