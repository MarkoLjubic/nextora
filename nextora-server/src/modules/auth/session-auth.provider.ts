import {
  AuthenticationRegistry,
  SessionCookieProvider,
  type SessionRecord,
} from '@nestjs/authentication';
import { Injectable } from '@nestjs/common';
import type { User } from '../users/user.js';
import { UsersRepository } from '../users/users.repository.js';

/**
 * Reads the session cookie and loads its user. Registers itself with the
 * registry, which is the chain the authentication guard runs per request.
 */
@Injectable()
export class SessionAuth extends SessionCookieProvider<User> {
  constructor(
    private readonly usersRepository: UsersRepository,
    registry: AuthenticationRegistry,
  ) {
    super();
    registry.registerProvider(this);
  }

  /**
   * Runs on every request with a live session cookie, so a deleted user
   * loses access right away: returning null ends the session.
   */
  protected validate(session: SessionRecord) {
    return this.usersRepository.findById(session.userId);
  }
}
