import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { type EntityManager, QueryFailedError, Repository } from 'typeorm';
import { EmailAlreadyTakenError } from './email-already-taken.error.js';
import { normalizeEmail } from './normalize-email.js';
import { UserEntity } from './user.entity.js';
import type { User } from './user.js';

/** Postgres: unique_violation. */
const UNIQUE_VIOLATION = '23505';

export interface CreateUserInput {
  email: string;
  name: string;
  passwordHash?: string | null;
  emailVerified?: boolean;
}

/** The only place that sees password hashes: callers get plain `User` objects. */
@Injectable()
export class UsersRepository {
  constructor(
    @InjectRepository(UserEntity)
    private readonly users: Repository<UserEntity>,
  ) {}

  /** Throws `EmailAlreadyTakenError` when the address already has an account. */
  async create({
    email,
    name,
    passwordHash = null,
    emailVerified = false,
  }: CreateUserInput): Promise<User> {
    const normalized = normalizeEmail(email);
    try {
      const row = await this.users.save(
        this.users.create({
          email: normalized,
          name,
          passwordHash,
          emailVerified,
        }),
      );
      return toUser(row);
    } catch (error) {
      if (isUniqueViolation(error)) {
        throw new EmailAlreadyTakenError(normalized);
      }
      throw error;
    }
  }

  async findById(id: string): Promise<User | null> {
    const row = await this.users.findOneBy({ id });
    return row ? toUser(row) : null;
  }

  /** For password sign-in and password reset only. */
  async findCredentials(
    email: string,
  ): Promise<{ user: User; passwordHash: string | null } | null> {
    const row = await this.users.findOneBy({ email: normalizeEmail(email) });
    return row ? { user: toUser(row), passwordHash: row.passwordHash } : null;
  }

  async updatePasswordHash(id: string, passwordHash: string): Promise<void> {
    await this.users.update({ id }, { passwordHash });
  }

  /**
   * `name` is part of the profile document, but it lives on the user, so the
   * write belongs here with the table's other writes. `manager` lets a caller
   * enlist it in its own transaction: a profile save stores the name together
   * with the rest of the document, or stores none of it.
   */
  async updateName(
    id: string,
    name: string,
    manager: EntityManager = this.users.manager,
  ): Promise<void> {
    await manager.update(UserEntity, { id }, { name });
  }
}

const toUser = ({ id, email, name, emailVerified }: UserEntity): User => ({
  id,
  email,
  name,
  emailVerified,
});

const isUniqueViolation = (error: unknown): boolean =>
  error instanceof QueryFailedError &&
  (error.driverError as { code?: string }).code === UNIQUE_VIOLATION;
