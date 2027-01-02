import { Public, SignInService } from '@nestjs/authentication';
import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  UnauthorizedException,
} from '@nestjs/common';
import { hours, minutes, SkipThrottle, Throttle } from '@nestjs/throttler';
import type { User } from '../users/user.js';
import {
  signInSchema,
  signUpSchema,
  type SignInDto,
  type SignUpDto,
} from './auth.schemas.js';
import { CredentialsService } from './credentials.service.js';

/**
 * Both routes are public, and both end in signIn(), which is the one place a
 * password becomes a session: it sets the cookie on the response itself,
 * deletes whatever session this browser had (session fixation), and refuses a
 * sign-in posted from another site's page (login CSRF).
 */
@Public()
@Controller('auth')
export class AuthController {
  constructor(
    private readonly credentialsService: CredentialsService,
    private readonly signInService: SignInService,
  ) {}

  // Every sign-up names a new address, so the per-account limit would only
  // punish someone whose password keeps failing the rules.
  @SkipThrottle({ account: true })
  @Throttle({ default: { limit: 10, ttl: hours(1) } })
  @Post('sign-up')
  async signUp(@Body({ schema: signUpSchema }) body: SignUpDto): Promise<User> {
    const user = await this.credentialsService.register(body);
    await this.signInService.signIn(user.id, { method: 'password' });
    return user;
  }

  @Throttle({
    default: { limit: 30, ttl: minutes(15) },
    account: { limit: 5, ttl: minutes(15) },
  })
  @Post('sign-in')
  @HttpCode(HttpStatus.OK)
  async signIn(@Body({ schema: signInSchema }) body: SignInDto): Promise<User> {
    const user = await this.credentialsService.verify(
      body.email,
      body.password,
    );
    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    await this.signInService.signIn(user.id, { method: 'password' });
    return user;
  }
}
