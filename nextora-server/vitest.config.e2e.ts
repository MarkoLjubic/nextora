import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    root: './',
    include: ['**/*.e2e-spec.ts'],
    // A database of its own: the specs truncate the tables they touch, and
    // without this they would empty the one the running application uses.
    // ConfigModule reads the env file first and process.env over it, so this
    // wins over DB_NAME in .env without the specs knowing about either.
    env: { DB_NAME: 'nextora_test' },
    // These specs share one database and truncate the same tables, so they
    // run one file at a time rather than wiping each other's rows.
    fileParallelism: false,
  },
});
