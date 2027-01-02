import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * `users` and `work_experience` were created before `uuidv7()` was the rule, and
 * their migrations have reached `main`, so the default is changed here rather
 * than there. The tables this branch creates carry `uuidv7()` from their own
 * CREATE TABLE instead.
 *
 * Only the default changes. Rows already written keep their v4 ids, which are
 * valid uuids and stay valid keys — the point of the rule is where the *next*
 * insert lands in the B-tree, not what the old rows look like.
 */
export class SwitchKeysToUuidv71798916788163 implements MigrationInterface {
  name = 'SwitchKeysToUuidv71798916788163';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "users" ALTER COLUMN "id" SET DEFAULT uuidv7()`,
    );
    await queryRunner.query(
      `ALTER TABLE "work_experience" ALTER COLUMN "id" SET DEFAULT uuidv7()`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "work_experience" ALTER COLUMN "id" SET DEFAULT gen_random_uuid()`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ALTER COLUMN "id" SET DEFAULT gen_random_uuid()`,
    );
  }
}
