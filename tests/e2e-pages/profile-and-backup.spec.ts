import { readFileSync, writeFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { collectFailures } from './failures';
import { APP_PAGES, createProfile } from './helpers';

test('create a profile, reload, still signed in', async ({ page }) => {
  await createProfile(page);
  await page.reload();
  await expect(page.getByRole('heading', { name: /hello, asha/i })).toBeVisible();
});

test('back up downloads centum-backup-*.json; delete profile; restore it; profile is back', async ({ page }, testInfo) => {
  await createProfile(page, 'Asha');
  await page.goto('./settings/');
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: /back up asha.s progress/i }).click()]);
  expect(download.suggestedFilename()).toMatch(/^centum-backup-asha-\d{4}-\d{2}-\d{2}\.json$/);
  const file = testInfo.outputPath(download.suggestedFilename());
  await download.saveAs(file);

  await page.getByLabel(/type the nickname/i).fill('Asha');
  await page.getByRole('button', { name: /delete this profile/i }).click();
  await expect(page.getByLabel(/nickname/i)).toBeVisible();

  await page.getByText(/have a backup file/i).click();
  await page.getByLabel(/choose a backup file/i).setInputFiles(file);
  await expect(page.getByText(/Asha · Class XII/)).toBeVisible();
  await page.getByRole('button', { name: /merge into this device/i }).click();
  await expect(page.getByRole('heading', { name: /hello, asha/i })).toBeVisible();
});

test('restoring a non-Centum file shows the reason and changes nothing', async ({ page }, testInfo) => {
  await createProfile(page, 'Asha');
  await page.goto('./settings/');
  const bad = testInfo.outputPath('notes.json');
  writeFileSync(bad, JSON.stringify({ app: 'something-else', data: [1, 2, 3] }));
  await page.getByLabel(/choose a backup file/i).setInputFiles(bad);
  await expect(page.getByText(/not a Centum backup/i)).toBeVisible();
  await expect(page.getByRole('button', { name: /merge into this device/i })).toHaveCount(0);
  await page.goto('./home/');
  await expect(page.getByRole('heading', { name: /hello, asha/i })).toBeVisible();
  expect(readFileSync(bad, 'utf8')).toContain('something-else');
});

test('at 320px width the page has no horizontal scroll', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await createProfile(page);
  // Every page, the landing included (it must fit a 360 px phone with room to spare).
  for (const path of APP_PAGES) {
    await page.goto(path);
    await page.waitForLoadState('networkidle');
    const width = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(width, path).toBeLessThanOrEqual(320);
  }
});

for (const scheme of ['dark', 'light'] as const) {
  test(`${scheme} device theme is applied before first paint`, async ({ browser }) => {
    const context = await browser.newContext({ colorScheme: scheme });
    const page = await context.newPage();
    await page.goto('./', { waitUntil: 'commit' });
    await page.waitForSelector('html[data-theme]', { state: 'attached' });
    await page.waitForLoadState('domcontentloaded');
    expect(await page.evaluate(() => document.documentElement.dataset.theme)).toBe(scheme);
    await context.close();
  });
}

test('reduced motion on the device sets data-motion=reduce', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto('./');
  await page.waitForLoadState('domcontentloaded');
  expect(await page.evaluate(() => document.documentElement.dataset.motion)).toBe('reduce');
  await context.close();
});

test('with IndexedDB blocked the app still opens and shows the not-saving banner', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'indexedDB', { value: undefined, configurable: true });
  });
  await createProfile(page);
  await expect(page.getByRole('status').filter({ hasText: /not being saved/i })).toBeVisible();
});

test('progress rings draw no box outline', async ({ page }) => {
  // A wrapper class named "ring" collided with Tailwind's ring utility and boxed every ring in a 1px shadow.
  await createProfile(page);
  const shadows = await page.locator('svg[role="img"]').evaluateAll((svgs) =>
    svgs.map((svg) => [svg, svg.parentElement].map((el) => (el ? getComputedStyle(el).boxShadow : 'none')).join(' | ')),
  );
  expect(shadows.length).toBeGreaterThan(0);
  for (const s of shadows) expect(s).toBe('none | none');
});

test('every page loads with zero failed requests', async ({ page }) => {
  const failures = collectFailures(page);
  await createProfile(page);
  for (const path of APP_PAGES) {
    await page.goto(path);
    await page.waitForLoadState('networkidle');
  }
  expect(failures).toEqual([]);
});

test('the site icon is declared under the base path and loads', async ({ page, request }) => {
  // Headless browsers never ask for a favicon, so without a declared icon real browsers 404 on /favicon.ico.
  await page.goto('./');
  const href = await page.locator('link[rel~="icon"]').first().getAttribute('href');
  expect(href ?? '').toMatch(/^\/centum\//);
  expect((await request.get(new URL(href ?? '', page.url()).toString())).status()).toBe(200);
});

test('Back up all profiles saves every profile on this device', async ({ page }, testInfo) => {
  await createProfile(page, 'Asha');
  await page.goto('./settings/');
  await page.getByRole('button', { name: /add or change profile/i }).click();
  await page.getByRole('button', { name: /add another profile/i }).click();
  await page.getByLabel(/nickname/i).fill('Ravi');
  await page.getByRole('button', { name: /start learning/i }).click();
  await expect(page.getByRole('heading', { name: /hello, ravi/i })).toBeVisible();
  await page.goto('./settings/');
  await expect(page.getByRole('button', { name: /back up ravi.s progress/i })).toBeVisible();
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: /back up all profiles/i }).click()]);
  expect(download.suggestedFilename()).toMatch(/^centum-backup-all-/);
  const file = testInfo.outputPath('all.json');
  await download.saveAs(file);
  const saved = JSON.parse((await import('node:fs')).readFileSync(file, 'utf8')) as { learners: { nickname: string }[] };
  expect(saved.learners.map((l) => l.nickname).sort()).toEqual(['Asha', 'Ravi']);
});
