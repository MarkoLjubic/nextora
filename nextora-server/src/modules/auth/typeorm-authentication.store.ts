import {
  AuthenticationStorage,
  type EmailTokenPurpose,
  type EmailTokenRecord,
  type EmailTokenStore,
  type SessionRecord,
  type SessionStore,
} from '@nestjs/authentication';
import { Injectable } from '@nestjs/common';
import {
  DataSource,
  type FindOptionsWhere,
  LessThan,
  LessThanOrEqual,
} from 'typeorm';
import {
  EmailTokenEntity,
  type Json,
  SessionEntity,
} from './authentication.entity.js';

/**
 * Keeps sessions and mailed tokens in PostgreSQL instead of in the package's
 * in-memory default, which loses them on every restart.
 *
 * Every method that decides whether something works once is a single
 * conditional statement rather than a read followed by a write, which is what
 * makes the guarantees hold with more than one API instance. Never `save()`:
 * it would write back a row a sign-out just deleted. The contracts for refresh
 * tokens, MFA, magic links and OIDC state stay on the in-memory default, since
 * none of those features is configured.
 */
@Injectable()
export class TypeOrmAuthenticationStore
  implements SessionStore, EmailTokenStore
{
  /** Anyone can ask for a reset link, so pending tokens are capped. */
  protected readonly maxPending: number = 100_000;

  constructor(
    private readonly dataSource: DataSource,
    storage: AuthenticationStorage,
  ) {
    storage.registerSource({ sessions: this, emailTokens: this });
  }

  private get manager() {
    return this.dataSource.manager;
  }

  // Sessions

  async getSession(id: string): Promise<SessionRecord | undefined> {
    const row = await this.manager.findOneBy(SessionEntity, { id });
    return row ? withoutNulls(row) : undefined;
  }

  async createSession({
    id,
    userId,
    createdAt,
    expiresAt,
    lastActiveAt,
    mfa,
    metadata,
  }: SessionRecord): Promise<void> {
    await this.manager.insert(SessionEntity, {
      id,
      userId,
      createdAt,
      expiresAt,
      lastActiveAt,
      mfa: mfa ?? null,
      // JSON-safe: the package stores whatever session.metadata returned.
      metadata: (metadata ?? null) as Record<string, Json> | null,
    });
    // Keeps the table bounded, now that we hold a fresh clock reading.
    await this.manager.delete(SessionEntity, {
      expiresAt: LessThanOrEqual(createdAt),
    });
  }

  /** Conditional: a session a sign-out deleted must stay deleted. */
  async touchSession(id: string, lastActiveAt: Date): Promise<void> {
    await this.manager.update(
      SessionEntity,
      { id, lastActiveAt: LessThan(lastActiveAt) },
      { lastActiveAt },
    );
  }

  /**
   * Whether this call deleted it: of two rotations of one session, or a
   * rotation and a sign-out, exactly one may win.
   */
  async deleteSession(id: string): Promise<boolean> {
    const { affected } = await this.manager.delete(SessionEntity, { id });
    return (affected ?? 0) > 0;
  }

  async listUserSessions(userId: string): Promise<SessionRecord[]> {
    const rows = await this.manager.findBy(SessionEntity, { userId });
    return rows.map(withoutNulls);
  }

  async deleteUserSessions(userId: string): Promise<void> {
    await this.manager.delete(SessionEntity, { userId });
  }

  // Password reset and email verification links

  async saveEmailToken(record: EmailTokenRecord): Promise<void> {
    await this.manager.insert(EmailTokenEntity, {
      ...record,
      fingerprint: record.fingerprint ?? null,
    });
    await this.trimEmailTokens(record.createdAt);
  }

  /** `DELETE … RETURNING`: one link must not set two passwords. */
  async consumeEmailToken(
    id: string,
    purpose: EmailTokenPurpose,
  ): Promise<EmailTokenRecord | undefined> {
    const row = await this.deleteEmailTokenReturning({ id, purpose });
    return row ? withoutNulls(row) : undefined;
  }

  async deleteUserEmailTokens(
    userId: string,
    purpose: EmailTokenPurpose,
  ): Promise<void> {
    await this.manager.delete(EmailTokenEntity, { userId, purpose });
  }

  /** Drops what has expired and, past the cap, what expires first. */
  private async trimEmailTokens(now: Date): Promise<void> {
    await this.manager.delete(EmailTokenEntity, {
      expiresAt: LessThanOrEqual(now),
    });
    const [cutoff] = await this.manager.find(EmailTokenEntity, {
      select: { expiresAt: true },
      order: { expiresAt: 'DESC' },
      skip: this.maxPending,
      take: 1,
    });
    if (cutoff) {
      await this.manager.delete(EmailTokenEntity, {
        expiresAt: LessThanOrEqual(cutoff.expiresAt),
      });
    }
  }

  /** The query builder returns raw column names, so map them back to properties. */
  private async deleteEmailTokenReturning(
    where: FindOptionsWhere<EmailTokenEntity>,
  ): Promise<EmailTokenEntity | undefined> {
    const { raw } = await this.manager
      .createQueryBuilder()
      .delete()
      .from(EmailTokenEntity)
      .where(where)
      .returning('*')
      .execute();

    const [row] = raw as EmailTokenRow[];
    if (!row) {
      return undefined;
    }

    return {
      id: row.id,
      purpose: row.purpose,
      userId: row.user_id,
      email: row.email,
      fingerprint: row.fingerprint,
      createdAt: row.created_at,
      expiresAt: row.expires_at,
    };
  }
}

/** `RETURNING *` hands back database column names, not entity properties. */
interface EmailTokenRow {
  id: string;
  purpose: EmailTokenPurpose;
  user_id: string;
  email: string;
  fingerprint: string | null;
  created_at: Date;
  expires_at: Date;
}

/** A row without its NULL columns: the package's records leave optional fields out. */
type WithoutNulls<T> = {
  [K in keyof T as null extends T[K] ? never : K]: T[K];
} & {
  [K in keyof T as null extends T[K] ? K : never]?: Exclude<T[K], null>;
};

const withoutNulls = <T extends object>(row: T): WithoutNulls<T> =>
  Object.fromEntries(
    Object.entries(row).filter(([, value]) => value !== null),
  ) as WithoutNulls<T>;
