import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersModule } from '../users/users.module.js';
import { AuthController } from './auth.controller.js';
import { EmailTokenEntity, SessionEntity } from './authentication.entity.js';
import { CredentialsService } from './credentials.service.js';
import { PasswordResetController } from './password-reset.controller.js';
import {
  PasswordResetMail,
  PasswordResetMailer,
} from './password-reset.mailer.js';
import { SessionAuth } from './session-auth.provider.js';
import { SessionController } from './session.controller.js';
import { TypeOrmAuthenticationStore } from './typeorm-authentication.store.js';

@Module({
  imports: [
    UsersModule,
    TypeOrmModule.forFeature([SessionEntity, EmailTokenEntity]),
  ],
  controllers: [AuthController, SessionController, PasswordResetController],
  providers: [
    SessionAuth,
    TypeOrmAuthenticationStore,
    CredentialsService,
    PasswordResetMailer,
    PasswordResetMail,
  ],
})
export class AuthModule {}
