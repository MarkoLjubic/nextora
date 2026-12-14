import type { User } from '../users/user.js';

/**
 * Tells @nestjs/authentication what a user is, once for the whole app, so
 * `@CurrentUser('name')` and `AuthenticationContext.user` are typed.
 */
declare module '@nestjs/authentication' {
  interface AuthenticationTypes {
    user: User;
  }
}
