import { fileURLToPath } from 'node:url';
import { expect, test } from '@playwright/test';
import { collectFailures } from './failures';
import { routesOf } from '../../scripts/write-sitemap.mjs';

test('the learner chooser loads under the base path with no failed requests', async ({ page }) => {
  const failures = collectFailures(page);
  await page.goto('./start/');
  await expect(page.getByRole('heading', { name: 'Centum' })).toBeVisible();
  await page.waitForLoadState('networkidle');
  expect(failures).toEqual([]);
});

/**
 * Plan 1D Task 8: every exported route (read from the test export, not a fixed list) loads under the CSP with no
 * violation, and every request it makes stays on this site (master prompt §8.2: no third-party origins; 1A M15).
 */
const ROUTES = routesOf(fileURLToPath(new URL('../../apps/web/out-test', import.meta.url)));

test('every route keeps to the CSP and to this site', async ({ page, baseURL }) => {
  const origin = new URL(baseURL!).origin;
  const elsewhere: string[] = [];
  page.on('request', (req) => {
    const url = new URL(req.url());
    if (url.protocol !== 'data:' && url.protocol !== 'blob:' && url.origin !== origin) elsewhere.push(req.url());
  });
  await page.addInitScript(() => {
    const seen: string[] = [];
    (window as unknown as { __cspSeen: string[] }).__cspSeen = seen;
    document.addEventListener('securitypolicyviolation', (e) => seen.push(`${e.violatedDirective} ${e.blockedURI}`));
  });
  expect(ROUTES.length).toBeGreaterThanOrEqual(10);
  for (const route of ROUTES) {
    await page.goto(`.${route}`);
    await page.waitForLoadState('networkidle');
    const violations = await page.evaluate(() => (window as unknown as { __cspSeen: string[] }).__cspSeen);
    expect(violations, route).toEqual([]);
    expect(await page.locator('meta[http-equiv="Content-Security-Policy"]').count(), route).toBe(1);
  }
  expect(elsewhere).toEqual([]);
});
