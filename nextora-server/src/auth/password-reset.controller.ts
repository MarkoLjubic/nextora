import { PasswordResetService, Public } from '@nestjs/authentication';
import {
  BadRequestException,
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
} from '@nestjs/common';
import { minutes, Throttle } from '@nestjs/throttler';
import { accountEmail } from './account-email.js';
import {
  forgotPasswordSchema,
  resetPasswordSchema,
  type ForgotPasswordDto,
  type ResetPasswordDto,
} from './auth.schemas.js';

@Public()
@Controller('auth/password')
export class PasswordResetController {
  constructor(private readonly passwordResetService: PasswordResetService) {}

  /**
   * request() returns before it looks the address up, and finds the account,
   * stores the token and sends the mail afterwards. So an address nobody
   * registered gets the same 202, in the same time, as a real one: the route
   * cannot tell anyone who has an account.
   */
  // Per address whatever the IP address, so nobody can fill a customer's inbox
  // with reset links from one address or from many. Using the limit up only
  // delays the customer's own request: the links already sent went to them,
  // and any of those still works.
  @Throttle({
    default: { limit: 10, ttl: minutes(15) },
    account: { limit: 3, ttl: minutes(15), getTracker: accountEmail },
  })
  @Post('forgot')
  @HttpCode(HttpStatus.ACCEPTED)
  forgot(
    @Body({ schema: forgotPasswordSchema }) body: ForgotPasswordDto,
  ): void {
    this.passwordResetService.request(body.email);
  }

  /**
   * Called by the page the link opens. reset() burns the token, invalidates
   * the user's other links, and ends every session of the account, so whoever
   * knew the old password is signed out; signIn gives this browser a new one.
   */
  @Post('reset')
  @HttpCode(HttpStatus.OK)
  async reset(
    @Body({ schema: resetPasswordSchema }) body: ResetPasswordDto,
  ): Promise<void> {
    const result = await this.passwordResetService.reset(
      body.token,
      body.password,
      { signIn: true },
    );
    if (!result) {
      throw new BadRequestException('This link is invalid or has expired');
    }
  }
}
