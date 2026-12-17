import {
  AuthenticationRegistry,
  PasswordResetHandler,
  type PasswordResetLink,
} from '@nestjs/authentication';
import { Injectable } from '@nestjs/common';
import { html, Mailer, type Mailable } from '@nestjs/mail';
import { UsersRepository } from '../users/users.repository.js';

@Injectable()
export class PasswordResetMail implements Mailable<PasswordResetLink> {
  render({ url }: PasswordResetLink) {
    return {
      subject: 'New password for your Nextora account',
      html: html`
        <p>Someone asked for a new password for your Nextora account.</p>
        <p><a href="${url}">Set a new password</a></p>
        <p>
          The link works once and lasts an hour. If this was not you, ignore
          this email — your password stays as it is.
        </p>
      `,
    };
  }
}

/**
 * The package owns the tokens; this finds accounts, sends the link and stores
 * the new hash.
 */
@Injectable()
export class PasswordResetMailer extends PasswordResetHandler {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly mailer: Mailer,
    registry: AuthenticationRegistry,
  ) {
    super();
    registry.registerHandler('passwordReset', this);
  }

  /**
   * The address and hash decide where the link goes and how long it stays
   * valid: it is sent to the address the account has stored, never the one
   * typed into the form, and any password change invalidates it.
   */
  async findUser(email: string) {
    const found = await this.usersRepository.findCredentials(email);
    return (
      found && {
        id: found.user.id,
        email: found.user.email,
        passwordHash: found.passwordHash,
      }
    );
  }

  async send(link: PasswordResetLink): Promise<void> {
    await this.mailer.send(PasswordResetMail, { to: link.email, data: link });
  }

  updatePassword(userId: string, passwordHash: string): Promise<void> {
    return this.usersRepository.updatePasswordHash(userId, passwordHash);
  }
}
