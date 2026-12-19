import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['src/**/*.test.ts'],
    env: { DATABASE_URL: process.env.TEST_DATABASE_URL || ':memory:', JWT_SECRET: 'test-secret-for-vitest-only' },
    // One in-memory database per test file.
    pool: 'forks',
  },
});
