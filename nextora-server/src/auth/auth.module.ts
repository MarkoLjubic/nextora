import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersModule } from '../users/users.module.js';
import { AuthController } from './auth.controller.js';
import { EmailTokenEntity, SessionEntity } from './authentication.entity.js';
import { CredentialsService } from './credentials.service.js';
import { SessionAuth } from './session-auth.provider.js';
import { SessionController } from './session.controller.js';
import { TypeOrmAuthenticationStore } from './typeorm-authentication.store.js';

@Module({
  imports: [
    UsersModule,
    TypeOrmModule.forFeature([SessionEntity, EmailTokenEntity]),
  ],
  controllers: [AuthController, SessionController],
  providers: [SessionAuth, TypeOrmAuthenticationStore, CredentialsService],
})
export class AuthModule {}
