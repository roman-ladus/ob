import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts', 'scripts/**/*.test.ts'],
    setupFiles: ['src/test/setup-data-dir.ts'],
    testTimeout: 120_000,
    hookTimeout: 120_000,
  },
});