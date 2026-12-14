import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateAuthenticationTables1796912825534 implements MigrationInterface {
  name = 'CreateAuthenticationTables1796912825534';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "sessions" ("id" text NOT NULL, "user_id" text NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL, "expires_at" TIMESTAMP WITH TIME ZONE NOT NULL, "last_active_at" TIMESTAMP WITH TIME ZONE NOT NULL, "mfa" text, "metadata" jsonb, CONSTRAINT "PK_3238ef96f18b355b671619111bc" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "sessions_expires_at_idx" ON "sessions"  ("expires_at") `,
    );
    await queryRunner.query(
      `CREATE INDEX "sessions_user_id_idx" ON "sessions"  ("user_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "email_tokens" ("id" text NOT NULL, "purpose" text NOT NULL, "user_id" text NOT NULL, "email" text NOT NULL, "fingerprint" text, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL, "expires_at" TIMESTAMP WITH TIME ZONE NOT NULL, CONSTRAINT "PK_08abb3fa348e894c274a6730d35" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "email_tokens_expires_at_idx" ON "email_tokens"  ("expires_at") `,
    );
    await queryRunner.query(
      `CREATE INDEX "email_tokens_user_id_purpose_idx" ON "email_tokens"  ("user_id", "purpose") `,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP INDEX "public"."email_tokens_user_id_purpose_idx"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."email_tokens_expires_at_idx"`,
    );
    await queryRunner.query(`DROP TABLE "email_tokens"`);
    await queryRunner.query(`DROP INDEX "public"."sessions_user_id_idx"`);
    await queryRunner.query(`DROP INDEX "public"."sessions_expires_at_idx"`);
    await queryRunner.query(`DROP TABLE "sessions"`);
  }
}
