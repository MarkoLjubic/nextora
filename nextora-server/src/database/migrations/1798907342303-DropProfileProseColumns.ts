import { MigrationInterface, QueryRunner } from 'typeorm';

export class DropProfileProseColumns1798907342303 implements MigrationInterface {
  name = 'DropProfileProseColumns1798907342303';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "profiles" DROP COLUMN "languages"`);
    await queryRunner.query(`ALTER TABLE "profiles" DROP COLUMN "school"`);
    await queryRunner.query(`ALTER TABLE "profiles" DROP COLUMN "degree"`);
  }

  /**
   * This restores the shape, not the text. `school` and `degree` were carried
   * into the `education` table before they were dropped, so reverting leaves
   * them behind as empty strings with the rows still in `education`;
   * `profiles.languages` was never carried anywhere, having no format to parse,
   * and is gone for good.
   */
  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "profiles" ADD "degree" text NOT NULL DEFAULT ''`,
    );
    await queryRunner.query(
      `ALTER TABLE "profiles" ADD "school" text NOT NULL DEFAULT ''`,
    );
    await queryRunner.query(
      `ALTER TABLE "profiles" ADD "languages" text NOT NULL DEFAULT ''`,
    );
  }
}
