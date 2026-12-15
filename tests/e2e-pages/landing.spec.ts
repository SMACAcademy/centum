import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test } from '@playwright/test';
import { collectFailures } from './failures';
import { createProfile } from './helpers';

const OUT = fileURLToPath(new URL('../../apps/web/out-test', import.meta.url));

test('the landing loads under the base path with zero failed requests, and has its links', async ({ page }) => {
  const failures = collectFailures(page);
  await page.goto('./');
  await expect(page.getByRole('heading', { level: 1 })).toContainText(/score a centum/i);
  await page.waitForLoadState('networkidle');
  // The world is decoration: live with WebGL, a still gradient without; hidden from assistive technology either way.
  const world = page.locator('.lp-world');
  await expect(world).toHaveAttribute('aria-hidden', 'true');
  await expect(world).toHaveAttribute('data-world-state', /^(live|still)$/);

  const nav = page.getByRole('navigation', { name: 'Main' });
  // The zone links fold away on narrow screens (the page itself is the way through there), so hidden ones count too.
  for (const name of ['Physics', 'Maths', 'Chemistry', 'Biology']) {
    await expect(nav.getByRole('link', { name, includeHidden: true })).toHaveAttribute('href', `#${name.toLowerCase()}`);
  }
  await expect(nav.getByRole('link', { name: /start learning/i })).toBeVisible();
  const hero = page.locator('section[aria-labelledby="hero-title"]');
  await expect(hero.getByRole('link', { name: 'Start learning' })).toHaveAttribute('href', '/centum/start/');
  await expect(hero.getByRole('link', { name: /fly through it/i })).toHaveAttribute('href', '#physics');
  await expect(page.getByRole('link', { name: /lumen/i })).toHaveAttribute('href', 'https://smacacademy.github.io/lumen/');
  await expect(page.getByText(/Not affiliated with NCERT, CBSE or NTA/)).toBeVisible();
  expect(failures).toEqual([]);
});

test('"Start learning" reaches the learner chooser', async ({ page }) => {
  await page.goto('./');
  await page.locator('section[aria-labelledby="hero-title"]').getByRole('link', { name: 'Start learning' }).click();
  await expect(page).toHaveURL(/\/centum\/start\/$/);
  await expect(page.getByRole('heading', { name: /create your profile/i })).toBeVisible();
});

test('a returning learner gets Continue, straight into the app', async ({ page }) => {
  await createProfile(page, 'Asha');
  await page.goto('./');
  const go = page.locator('section[aria-labelledby="hero-title"]').getByRole('link', { name: /continue as asha/i });
  await expect(go).toHaveAttribute('href', '/centum/home/');
  await go.click();
  await expect(page.getByRole('heading', { name: /hello, asha/i })).toBeVisible();
});

test('fits a 360 px phone with no horizontal scroll', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('./');
  await page.waitForLoadState('networkidle');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
});

test('three.js is built into chunks of its own, loaded only by the landing, and never precached', async ({ page }) => {
  const chunkDir = join(OUT, '_next', 'static', 'chunks');
  const world = readdirSync(chunkDir).filter((f) => f.endsWith('.js') && readFileSync(join(chunkDir, f), 'utf8').includes('__worldModule:landing'));
  expect(world).toHaveLength(1);
  const precache = JSON.parse(/const PRECACHE = (\[[^\]]*\])/.exec(readFileSync(join(OUT, 'sw.js'), 'utf8'))![1]!) as string[];
  expect(precache.filter((p) => p.endsWith(`/${world[0]}`))).toEqual([]);
  // Opening the landing with WebGL asks for that chunk; opening Home does not.
  const asked: string[] = [];
  page.on('request', (req) => asked.push(req.url()));
  await createProfile(page);
  expect(asked.filter((u) => u.endsWith(`/${world[0]}`))).toEqual([]);
  await page.goto('./');
  await expect(page.locator('.lp-world')).not.toHaveAttribute('data-world-state', 'loading');
  if ((await page.locator('.lp-world').getAttribute('data-world-state')) === 'live') {
    expect(asked.filter((u) => u.endsWith(`/${world[0]}`)).length).toBeGreaterThan(0);
  }
});
