import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateLicenses1798907527414 implements MigrationInterface {
  name = 'CreateLicenses1798907527414';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "licenses" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "profile_id" uuid NOT NULL, "position" integer NOT NULL, "name" text NOT NULL, "issuer" text NOT NULL DEFAULT '', "issued_month" integer NOT NULL, "issued_year" integer NOT NULL, "expires_month" integer, "expires_year" integer, "credential_id" text NOT NULL DEFAULT '', "credential_url" text NOT NULL DEFAULT '', CONSTRAINT "PK_da5021501ce80efa03de6f40086" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "licenses_profile_id_position_idx" ON "licenses"  ("profile_id", "position") `,
    );
    await queryRunner.query(
      `ALTER TABLE "licenses" ADD CONSTRAINT "FK_a703cf9cd00082a5fda122a5ae9" FOREIGN KEY ("profile_id") REFERENCES "profiles"("user_id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "licenses" DROP CONSTRAINT "FK_a703cf9cd00082a5fda122a5ae9"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."licenses_profile_id_position_idx"`,
    );
    await queryRunner.query(`DROP TABLE "licenses"`);
  }
}
