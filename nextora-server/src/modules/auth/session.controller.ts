import { CurrentUser, Public, SignInService } from '@nestjs/authentication';
import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  UnauthorizedException,
} from '@nestjs/common';
import type { User } from '../users/user.js';

/**
 * Kept apart from AuthController, which is @Public() as a class: `me` must be
 * guarded, and mixing the two would mean switching @Public() on per method.
 */
@Controller('auth')
export class SessionController {
  constructor(private readonly signInService: SignInService) {}

  /** What the web app calls on load to learn whether its session is still live. */
  @Get('me')
  me(@CurrentUser() user: User): User {
    return user;
  }

  /**
   * Public on purpose: a browser whose session has gone stale should still be
   * able to sign itself out. signOut() ends the session in this browser's
   * cookie and clears the cookie.
   */
  @Public()
  @Post('sign-out')
  @HttpCode(HttpStatus.NO_CONTENT)
  async signOut(): Promise<void> {
    if (!(await this.signInService.signOut())) {
      throw new UnauthorizedException('No session to sign out of');
    }
  }
}
