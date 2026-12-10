import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { normalizeEmail } from './normalize-email.js';
import { UserEntity } from './user.entity.js';
import type { User } from './user.js';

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

  async create({
    email,
    name,
    passwordHash = null,
    emailVerified = false,
  }: CreateUserInput): Promise<User> {
    const row = await this.users.save(
      this.users.create({
        email: normalizeEmail(email),
        name,
        passwordHash,
        emailVerified,
      }),
    );
    return toUser(row);
  }

  async findById(id: string): Promise<User | null> {
    const row = await this.users.findOneBy({ id });
    return row ? toUser(row) : null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const row = await this.users.findOneBy({ email: normalizeEmail(email) });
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
}

const toUser = ({ id, email, name, emailVerified }: UserEntity): User => ({
  id,
  email,
  name,
  emailVerified,
});
