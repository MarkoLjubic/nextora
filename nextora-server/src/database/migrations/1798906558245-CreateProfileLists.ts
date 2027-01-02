import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateProfileLists1798906558245 implements MigrationInterface {
  name = 'CreateProfileLists1798906558245';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "education" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "profile_id" uuid NOT NULL, "position" integer NOT NULL, "school" text NOT NULL DEFAULT '', "degree" text NOT NULL DEFAULT '', "from_month" integer, "from_year" integer, "to_month" integer, "to_year" integer, CONSTRAINT "PK_bf3d38701b3030a8ad634d43bd6" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "education_profile_id_position_idx" ON "education"  ("profile_id", "position") `,
    );
    await queryRunner.query(
      `CREATE TABLE "profile_languages" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "profile_id" uuid NOT NULL, "position" integer NOT NULL, "name" text NOT NULL, "level" text NOT NULL, CONSTRAINT "PK_8256a549ade3e41099f34293a7e" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "profile_languages_profile_id_position_idx" ON "profile_languages"  ("profile_id", "position") `,
    );
    await queryRunner.query(
      `ALTER TABLE "education" ADD CONSTRAINT "FK_79077876915d6aa872cda4e38fd" FOREIGN KEY ("profile_id") REFERENCES "profiles"("user_id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "profile_languages" ADD CONSTRAINT "FK_ac071dc85f089e1b9c2e56f7fb5" FOREIGN KEY ("profile_id") REFERENCES "profiles"("user_id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );

    // The one entry the design had, carried over as the first row. Both columns
    // default to '', so a profile with neither filled in gets no row at all
    // rather than an empty one. `profiles.languages` has no counterpart here:
    // it is free text with no format to parse, and a later migration drops it.
    await queryRunner.query(
      `INSERT INTO "education" ("profile_id", "position", "school", "degree") SELECT "user_id", 0, "school", "degree" FROM "profiles" WHERE "school" <> '' OR "degree" <> ''`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "profile_languages" DROP CONSTRAINT "FK_ac071dc85f089e1b9c2e56f7fb5"`,
    );
    await queryRunner.query(
      `ALTER TABLE "education" DROP CONSTRAINT "FK_79077876915d6aa872cda4e38fd"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."profile_languages_profile_id_position_idx"`,
    );
    await queryRunner.query(`DROP TABLE "profile_languages"`);
    await queryRunner.query(
      `DROP INDEX "public"."education_profile_id_position_idx"`,
    );
    await queryRunner.query(`DROP TABLE "education"`);
  }
}
