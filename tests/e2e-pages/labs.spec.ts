import { expect, test, type Page } from '@playwright/test';

/**
 * Plan 2B Task 7: every Discover lab in every one of its modes (the 2A deferred minor), and offline play of each new
 * chapter after "Save Physics", under the Pages base path. Plan 2C adds the electrostatics chapters (XII-1, XII-2).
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

function errorsOf(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(e.message));
  return errors;
}

const LABS = ['phy11-02', 'phy11-03', 'phy11-04', 'phy11-05', 'phy11-06', 'phy11-07', 'phy11-08', 'phy11-09', 'phy11-10', 'phy11-11', 'phy11-12', 'phy11-13', 'phy11-14', 'phy12-01', 'phy12-02', 'phy12-03', 'phy12-04', 'phy12-05', 'phy12-06', 'phy12-07', 'phy12-09', 'phy12-10', 'phy12-11', 'phy12-12', 'phy12-13', 'phy12-14'];

for (const chapter of LABS) {
  // Heavy: each test draws every mode of a full simulation. On the emulated phone, beside three other browsers, page
  // loads time out on a busy machine (root-cause panel, 17 Dec, D5). The phone layout of every page is still checked
  // by the narrow-screen page test; the lab drawing is checked here once, on the laptop.
  test(`${chapter}: the Discover lab draws every mode with live values and no errors`, async ({ page }) => {
    test.skip(test.info().project.name === 'phone', 'labs are drawn on the laptop only (D5)');
    const errors = errorsOf(page);
    await seed(page);
    await page.goto(`./play/?level=${chapter}.L01`);
    await expect(page.getByRole('tablist', { name: /lab views/i })).toBeVisible();
    await page.getByRole('tab', { name: 'Play' }).click();
    const modes = page.getByRole('group', { name: 'What to show' }).getByRole('button');
    const count = await modes.count();
    for (let i = 0; i < Math.max(count, 1); i++) {
      if (count > 0) {
        await modes.nth(i).click();
        await expect(modes.nth(i)).toHaveAttribute('aria-pressed', 'true');
      }
      await expect(page.locator('canvas').first(), `${chapter} mode ${i}`).toBeVisible();
      await expect(page.getByRole('group', { name: /live values/i })).toBeVisible();
    }
    expect(errors).toEqual([]);
  });
}

test('a formula with room to spare never shows a scroll bar (23 Dec: a last subscript hung 2 px over its box)', async ({ page }) => {
  await seed(page);
  await page.goto('./learn/concept/?chapter=phy11-05&concept=collisions-2d');
  await expect(page.locator('.lab-exam .math-inline .katex').first()).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  const scrolling = await page.locator('.math-inline').evaluateAll((all) =>
    all
      // A formula as wide as its line may scroll: that is what the box is for.
      .filter((e) => e.scrollWidth > e.clientWidth && e.scrollWidth < (e.parentElement?.clientWidth ?? 0))
      .map((e) => `${e.querySelector('annotation')?.textContent ?? ''}: ${e.scrollWidth} in ${e.clientWidth}`),
  );
  expect(scrolling).toEqual([]);
});

const OFFLINE = ['phy12-01', 'phy12-02', 'phy12-04', 'phy12-05', 'phy12-06', 'phy12-07', 'phy12-11', 'phy12-12', 'phy12-13', 'phy12-14'];

test('after Save Physics, a practice level of each electrostatics, magnetism, EMI and AC chapter plays with no connection', async ({ page, context }) => {
  const reading = OFFLINE.flatMap((c) => [`${c}.L01`, `${c}.L02`, `${c}.L03`]);
  await seed(page, reading);
  await page.goto('./home/?__sw=1');
  await expect(page.getByRole('heading', { name: /hello, asha/i })).toBeVisible();
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined));
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await page.goto('./settings/');
  await page.getByRole('button', { name: /save physics for offline use/i }).click();
  // The panel's intro also says 'saved on this device'; wait for the subject's own success line (plan 2B).
  await expect(page.getByText(/Physics works without a connection/)).toBeVisible({ timeout: 60_000 });

  await context.setOffline(true);
  for (const level of OFFLINE.map((c) => `${c}.L04`)) {
    await page.goto(`./play/?level=${level}`);
    await expect(page.locator('.question-prompt').first(), level).toBeVisible();
  }
  // A Discover lab opens offline too: lab code is in the shell, saved when the app is installed (2B review I3).
  await page.goto('./play/?level=phy12-07.L01');
  await expect(page.getByRole('tablist', { name: /lab views/i })).toBeVisible();
  await page.getByRole('tab', { name: 'Play' }).click();
  await expect(page.locator('canvas').first()).toBeVisible();
  await context.setOffline(false);
});

for (const chapter of OFFLINE) {
  test(`${chapter}: the lesson opens and steps through to its end (2B review I3)`, async ({ page }) => {
    const errors = errorsOf(page);
    await seed(page, [`${chapter}.L01`]);
    await page.goto(`./play/?level=${chapter}.L02`);
    await expect(page.getByRole('region', { name: 'Lesson' })).toBeVisible();
    // Storyboards inside the lesson have their own Next; the lesson's own Next is the last one on the page.
    const next = page.getByRole('button', { name: /^next$/i }).last();
    for (let i = 0; i < 100 && (await next.isVisible()); i++) await next.click();
    await expect(page.getByRole('button', { name: /finish lesson/i })).toBeVisible();
    expect(errors).toEqual([]);
  });
}
