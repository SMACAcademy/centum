import { defineConfig } from 'vitest/config';

/**
 * The content project runs the generator harness (300 seeds a template) and plans full sessions for every chapter.
 * With eight chapters loading in parallel, single tests took longer than Vitest's 5 s default (plan 2B); a real hang
 * still fails at 60 s.
 */
export default defineConfig({
  test: { name: '@centum/content', testTimeout: 60_000, hookTimeout: 60_000 },
});
