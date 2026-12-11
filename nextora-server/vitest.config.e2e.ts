import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    root: './',
    include: ['**/*.e2e-spec.ts'],
    // These specs share one database and truncate the same tables, so they
    // run one file at a time rather than wiping each other's rows.
    fileParallelism: false,
  },
});
