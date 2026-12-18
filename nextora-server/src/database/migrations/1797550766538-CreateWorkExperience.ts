import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateWorkExperience1797550766538 implements MigrationInterface {
  name = 'CreateWorkExperience1797550766538';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "work_experience" ("id" uuid NOT NULL DEFAULT gen_random_uuid(), "profile_id" uuid NOT NULL, "position" integer NOT NULL, "role" text NOT NULL, "company" text NOT NULL, "from_month" integer NOT NULL, "from_year" integer NOT NULL, "to_month" integer, "to_year" integer, "is_current" boolean NOT NULL DEFAULT false, "description" text NOT NULL DEFAULT '', CONSTRAINT "PK_d4bef63ad6da7ec327515c121bd" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "work_experience_profile_id_position_idx" ON "work_experience"  ("profile_id", "position") `,
    );
    await queryRunner.query(
      `ALTER TABLE "work_experience" ADD CONSTRAINT "FK_ea5182dc902fd3327674007822a" FOREIGN KEY ("profile_id") REFERENCES "profiles"("user_id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "work_experience" DROP CONSTRAINT "FK_ea5182dc902fd3327674007822a"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."work_experience_profile_id_position_idx"`,
    );
    await queryRunner.query(`DROP TABLE "work_experience"`);
  }
}
