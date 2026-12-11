import { PasswordHasher } from '@nestjs/authentication';
import { ConflictException, Injectable } from '@nestjs/common';
import { EmailAlreadyTakenError } from '../users/email-already-taken.error.js';
import type { User } from '../users/user.js';
import { UsersRepository } from '../users/users.repository.js';
import type { SignUpDto } from './auth.schemas.js';

@Injectable()
export class CredentialsService {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly passwordHasher: PasswordHasher,
  ) {}

  /**
   * The address stays unverified: anyone can type any email into a sign-up
   * form. The unique index is the check for a taken address, so there is no
   * lookup first: two parallel sign-ups cannot both get past an insert.
   */
  async register({ name, email, password }: SignUpDto): Promise<User> {
    const passwordHash = await this.passwordHasher.hash(password);

    try {
      return await this.usersRepository.create({ name, email, passwordHash });
    } catch (error) {
      if (error instanceof EmailAlreadyTakenError) {
        throw new ConflictException('Email already registered');
      }
      throw error;
    }
  }

  /** The user, or null when the email or the password is wrong. */
  async verify(email: string, password: string): Promise<User | null> {
    const found = await this.usersRepository.findCredentials(email);

    // Called even when nothing was found: the hasher then checks a dummy hash,
    // so an unknown email takes as long to answer as a wrong password.
    const valid = await this.passwordHasher.verify(
      password,
      found?.passwordHash,
    );
    if (!valid || !found?.passwordHash) {
      return null;
    }

    // The cost settings have been raised since this hash was stored. Now, with
    // the plaintext in hand, is the only moment it can be upgraded.
    if (this.passwordHasher.needsRehash(found.passwordHash)) {
      await this.usersRepository.updatePasswordHash(
        found.user.id,
        await this.passwordHasher.hash(password),
      );
    }

    return found.user;
  }
}
