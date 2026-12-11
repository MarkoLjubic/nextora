import {
  AuthenticationRegistry,
  PasswordResetHandler,
  type PasswordResetLink,
} from '@nestjs/authentication';
import { Injectable } from '@nestjs/common';
import { html, Mailer, type Mailable } from '@nestjs/mail';
import { UsersRepository } from '../users/users.repository.js';

/** Copy the recipient reads, so Serbian, like the rest of the product's UI. */
@Injectable()
export class PasswordResetMail implements Mailable<PasswordResetLink> {
  render({ url }: PasswordResetLink) {
    return {
      subject: 'Nova lozinka za Nextora nalog',
      html: html`
        <p>Zatražena je nova lozinka za tvoj Nextora nalog.</p>
        <p><a href="${url}">Postavi novu lozinku</a></p>
        <p>
          Link radi jednom i važi sat vremena. Ako to nisi bio ti, slobodno
          ignoriši ovaj email — lozinka ostaje nepromenjena.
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
