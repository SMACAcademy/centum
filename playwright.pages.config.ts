import { defineConfig, devices } from '@playwright/test';

/**
 * The GitHub Pages run: the test-mode export built with NEXT_PUBLIC_BASE_PATH=/centum (pnpm build:pages:test), served
 * under that sub-path with nothing at the domain's root, as Pages serves a project site. Every file the app
 * asks for must be found under the base path. Ported from CA_Foundation playwright.pages.config.ts.
 */
export const PAGES_BASE = '/centum';
const PORT = Number(process.env.E2E_PAGES_PORT) || 4392;
const ORIGIN = `http://localhost:${PORT}`;

export default defineConfig({
  testDir: 'tests/e2e-pages',
  fullyParallel: true,
  workers: 4,
  // Hang-only limits: this computer at times freezes every new connection for up to 40 s (docs/plans/2026-12-23-unit-test-stalls.md).
  timeout: 240_000,
  expect: { timeout: 45_000 },
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  outputDir: 'test-results/pages',
  reporter: process.env.CI ? [['github'], ['html', { open: 'never', outputFolder: 'playwright-report-pages' }]] : 'list',
  use: {
    // Relative paths in the tests resolve under the base path; a leading "/" would leave it.
    baseURL: `${ORIGIN}${PAGES_BASE}/`,
    navigationTimeout: 90_000,
    trace: 'on-first-retry',
  },
  projects: [
    { name: 'phone', use: { ...devices['Pixel 7'] } },
    { name: 'tablet', use: { ...devices['Galaxy Tab S4'] } },
    { name: 'laptop', use: { ...devices['Desktop Chrome'], viewport: { width: 1366, height: 768 } } },
  ],
  webServer: {
    command: `node scripts/static-server.mjs apps/web/out-test ${PORT} ${PAGES_BASE}`,
    url: `${ORIGIN}${PAGES_BASE}/`,
    reuseExistingServer: false,
    timeout: 60_000,
  },
});
