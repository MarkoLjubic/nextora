import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateProfiles1797550497713 implements MigrationInterface {
  name = 'CreateProfiles1797550497713';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "profiles" ("user_id" uuid NOT NULL, "title" text NOT NULL DEFAULT '', "phone" text NOT NULL DEFAULT '', "city" text NOT NULL DEFAULT '', "linkedin" text NOT NULL DEFAULT '', "summary" text NOT NULL DEFAULT '', "languages" text NOT NULL DEFAULT '', "school" text NOT NULL DEFAULT '', "degree" text NOT NULL DEFAULT '', "skills" text array NOT NULL DEFAULT '{}', "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_9e432b7df0d182f8d292902d1a2" PRIMARY KEY ("user_id"))`,
    );
    await queryRunner.query(
      `ALTER TABLE "profiles" ADD CONSTRAINT "FK_9e432b7df0d182f8d292902d1a2" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "profiles" DROP CONSTRAINT "FK_9e432b7df0d182f8d292902d1a2"`,
    );
    await queryRunner.query(`DROP TABLE "profiles"`);
  }
}
