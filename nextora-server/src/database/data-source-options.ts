import type { DataSourceOptions } from 'typeorm';

export interface DatabaseConnection {
  host: string;
  port: number;
  username: string;
  password: string;
  database: string;
  logging: boolean;
}

export function buildDataSourceOptions(
  connection: DatabaseConnection,
): DataSourceOptions {
  return {
    type: 'postgres',
    // No `uuidExtension`: it only picks which function TypeORM writes behind
    // `@PrimaryGeneratedColumn('uuid')`, and keys here declare `uuidv7()` as
    // their own default instead — see the rule in CLAUDE.md.
    host: connection.host,
    port: connection.port,
    username: connection.username,
    password: connection.password,
    database: connection.database,
    migrations: ['dist/database/migrations/*.js'],
    migrationsTableName: 'migrations',
    synchronize: false,
    logging: connection.logging,
  };
}
