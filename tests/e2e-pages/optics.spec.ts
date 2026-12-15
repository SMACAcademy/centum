import { expect, test, type Page } from '@playwright/test';

/**
 * Plan 2A Task 6: the optics batch in the browser, under the Pages base path. XII-9 and XII-10 open on a Discover lab;
 * XII-8 opens on its lesson. Each lab is walked through Watch, Play and Activities, with no console errors, and every
 * chapter is played offline after "Save Physics".
 */
async function seed(page: Page, passed: string[] = []) {
  await page.goto('./start/');
  await page.waitForFunction(() => 'seedLearner' in ((window as unknown as { __centum?: object }).__centum ?? {}));
  await page.evaluate(
    (levels) =>
      (window as unknown as { __centum: { seedLearner(f: unknown): Promise<string> } }).__centum.seedLearner({
        nickname: 'Asha',
        events: (levels as string[]).map((levelId, i) => ({
          type: 'level_result',
          at: Date.now() - 60_000 + i,
          payload: { sessionId: `seed:${levelId}`, levelId, chapterId: levelId.split('.')[0], score: 1, max: 1, passed: true, stars: 3, questionIds: [] },
        })),
      }),
    passed,
  );
}

function consoleErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(e.message));
  return errors;
}

for (const [chapter, title] of [
  ['phy12-09', /mirror|lens/i],
  ['phy12-10', /slit|wave|interference/i],
] as const) {
  test(`${chapter}: the Discover lab opens and every view works`, async ({ page }) => {
    const errors = consoleErrors(page);
    await seed(page);
    await page.goto(`./play/?level=${chapter}.L01`);
    await expect(page.getByRole('tablist', { name: /lab views/i })).toBeVisible();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);

    await page.getByRole('tab', { name: 'Watch' }).click();
    const next = page.getByRole('button', { name: /^next$/i });
    for (let i = 0; i < 12 && (await next.isEnabled()); i++) await next.click();
    await expect(next).toBeDisabled();

    await page.getByRole('tab', { name: 'Play' }).click();
    await expect(page.locator('canvas').first()).toBeVisible();
    const values = page.getByRole('group', { name: /live values/i });
    await expect(values).toBeVisible();

    await page.getByRole('tab', { name: 'Activities' }).click();
    await expect(page.getByRole('tab', { name: 'Predict' })).toBeVisible();
    expect(errors).toEqual([]);
  });
}

test('phy12-08: the chapter opens on its lesson, with no Discover level', async ({ page }) => {
  const errors = consoleErrors(page);
  await seed(page);
  await page.goto('./play/?level=phy12-08.L01');
  await expect(page.getByRole('region', { name: 'Lesson' })).toBeVisible();
  await page.goto('./learn/chapter/?id=phy12-08');
  await expect(page.getByRole('heading', { name: 'Electromagnetic Waves' })).toBeVisible();
  expect(errors).toEqual([]);
});

test('after Save Physics, a practice level of each optics chapter plays with no connection', async ({ page, context }) => {
  await seed(page, ['phy12-08.L01', 'phy12-08.L02', 'phy12-09.L01', 'phy12-09.L02', 'phy12-09.L03', 'phy12-10.L01', 'phy12-10.L02', 'phy12-10.L03']);
  await page.goto('./home/?__sw=1');
  await expect(page.getByRole('heading', { name: /hello, asha/i })).toBeVisible();
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined));
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await page.goto('./settings/');
  await page.getByRole('button', { name: /save physics for offline use/i }).click();
  // The panel's intro also says 'saved on this device'; wait for the subject's own success line (plan 2B).
  await expect(page.getByText(/Physics works without a connection/)).toBeVisible({ timeout: 30_000 });

  await context.setOffline(true);
  for (const level of ['phy12-08.L03', 'phy12-09.L04', 'phy12-10.L04']) {
    await page.goto(`./play/?level=${level}`);
    await expect(page.locator('.question-prompt').first(), level).toBeVisible();
  }
  await context.setOffline(false);
});
