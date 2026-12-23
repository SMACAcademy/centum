import path from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  resolve: { alias: { '@': path.resolve(import.meta.dirname, 'src') } },
  // The time limit only has to catch a hang: a test that takes 0.3 s alone ran past 5 s when other work on the machine
  // filled the processor and the memory (23 Dec).
  test: { name: 'web', testTimeout: 20_000, hookTimeout: 60_000, environment: 'jsdom', include: ['src/**/*.test.{ts,tsx}'], setupFiles: ['src/test/vitest-setup.ts'] },
});
