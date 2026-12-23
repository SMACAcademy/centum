import { expect, test, type Page } from '@playwright/test';

/**
 * Plan 1D Task 8: offline use under the Pages base path. The test build registers the worker only when a page asks
 * with ?__sw=1, so the other specs run without a cache in the way. Ported in spirit from CA_Foundation's offline spec.
 */
const CH = 'phy12-03';

async function seed(page: Page, passed: string[] = []) {
  await page.goto('./start/');
  await page.waitForFunction(() => 'seedLearner' in ((window as unknown as { __centum?: object }).__centum ?? {}));
  await page.evaluate(
    ([levels, chapterId]) =>
      (window as unknown as { __centum: { seedLearner(f: unknown): Promise<string> } }).__centum.seedLearner({
        nickname: 'Asha',
        events: (levels as string[]).map((levelId, i) => ({
          type: 'level_result',
          at: Date.now() - 60_000 + i,
          payload: { sessionId: `seed:${levelId}`, levelId, chapterId, score: 1, max: 1, passed: true, stars: 3, questionIds: [] },
        })),
      }),
    [passed, CH] as const,
  );
}

/** Opens Home with the worker switched on and waits until it controls the page. */
async function visitUntilControlled(page: Page): Promise<void> {
  await page.goto('./home/?__sw=1');
  await expect(page.getByRole('heading', { name: /hello, asha/i })).toBeVisible();
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined));
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
}

const controlled = (page: Page) => page.evaluate(() => navigator.serviceWorker.controller !== null);

test('after one visit, Home reloads offline, and an unsaved address shows the offline page', async ({ page, context }) => {
  await seed(page);
  await visitUntilControlled(page);
  // The worker's scope is the base path, never the domain root.
  expect(await page.evaluate(async () => (await navigator.serviceWorker.ready).scope)).toMatch(/\/centum\/$/);

  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('heading', { name: /hello, asha/i })).toBeVisible();
  expect(await controlled(page)).toBe(true);

  await page.goto('./never-visited/');
  await expect(page.getByRole('heading', { name: 'You are offline' })).toBeVisible();
  await page.getByRole('link', { name: 'Go to Home' }).click();
  await expect(page.getByRole('heading', { name: /hello, asha/i })).toBeVisible();
  await context.setOffline(false);
});

test('a chapter opened once online opens again offline', async ({ page, context }) => {
  await seed(page);
  await visitUntilControlled(page);
  await page.goto(`./learn/chapter/?id=${CH}`);
  await expect(page.getByRole('heading', { name: 'Current Electricity' })).toBeVisible();

  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Current Electricity' })).toBeVisible();
  expect(await controlled(page)).toBe(true);
  await context.setOffline(false);
});

test('Settings saves Physics for offline use, and then a level plays with no connection', async ({ page, context }) => {
  await seed(page, [`${CH}.L01`, `${CH}.L02`, `${CH}.L03`]);
  await visitUntilControlled(page);
  await page.goto('./settings/');
  await page.getByRole('button', { name: /save physics for offline use/i }).click();
  // The panel's intro also says 'saved on this device'; wait for the subject's own success line (plan 2B).
  await expect(page.getByText(/Physics works without a connection/)).toBeVisible({ timeout: 60_000 });

  await context.setOffline(true);
  await page.goto(`./play/?level=${CH}.L04`);
  await expect(page.locator('.question-prompt').first()).toBeVisible();
  expect(await controlled(page)).toBe(true);
  await context.setOffline(false);
});
