import { defineConfig, devices } from '@playwright/test';

/**
 * The root run: the plain export (pnpm build) served at the domain root. The same specs as the Pages run,
 * so a path that only works with or without the base path is caught by one of the two.
 */
const PORT = Number(process.env.E2E_PORT) || 4391;
const ORIGIN = `http://localhost:${PORT}`;

export default defineConfig({
  testDir: 'tests/e2e-pages',
  fullyParallel: true,
  workers: 2,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  outputDir: 'test-results/root',
  reporter: 'list',
  use: { baseURL: `${ORIGIN}/`, navigationTimeout: 30_000, trace: 'on-first-retry' },
  projects: [
    { name: 'phone', use: { ...devices['Pixel 7'] } },
    { name: 'laptop', use: { ...devices['Desktop Chrome'], viewport: { width: 1366, height: 768 } } },
  ],
  webServer: {
    command: `node scripts/static-server.mjs apps/web/out ${PORT}`,
    url: `${ORIGIN}/`,
    reuseExistingServer: false,
    timeout: 60_000,
  },
});
