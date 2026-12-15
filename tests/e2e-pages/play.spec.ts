import { expect, test, type Page } from '@playwright/test';
import { collectFailures } from './failures';

const CH = 'phy12-99';

/** Seeds a learner through the test bridge, with the given levels already passed. */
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

/** Answers whatever question is showing (not necessarily right) and moves on. */
async function answerAndContinue(page: Page) {
  await page.locator('.question-prompt').first().waitFor();
  const model = page.getByRole('button', { name: /show the model answer/i });
  if (await model.isVisible()) await model.click();
  const radio = page.getByRole('radio').first();
  if (await radio.isVisible()) await radio.click();
  const box = page.getByRole('textbox', { name: /your answer/i });
  if (await box.isVisible()) await box.fill('1');
  await page.getByRole('button', { name: /check answer/i }).click();
  await page.getByRole('button', { name: /next question|see result/i }).click();
}

test('the lesson level completes and opens the next level', async ({ page }) => {
  await seed(page);
  await page.goto(`./play/?level=${CH}.L02`);
  await expect(page.getByRole('region', { name: 'Lesson' })).toBeVisible();
  const next = page.getByRole('button', { name: /^next$/i });
  while (await next.isVisible()) await next.click();
  await page.getByRole('button', { name: /finish lesson/i }).click();
  await expect(page.getByRole('heading', { name: /lesson complete/i })).toBeVisible();
  await expect(page.getByRole('link', { name: /cards/i })).toBeVisible();
});

test('a recognition level can be played to the result screen, with stars and XP shown', async ({ page }) => {
  await seed(page, [`${CH}.L02`, `${CH}.L03`]);
  await page.goto(`./play/?level=${CH}.L04`);
  await expect(page.getByText('1 / 4')).toBeVisible();
  for (let i = 0; i < 4; i++) await answerAndContinue(page);
  await expect(page.getByRole('heading', { name: /level passed|not passed yet/i })).toBeVisible();
  await expect(page.getByLabel(/of 3 stars/)).toBeVisible();
  await expect(page.getByText(/^\+\d+ XP$/)).toBeVisible();
});

test('reloading mid-level resumes at the next unanswered question with the same questions', async ({ page }) => {
  await seed(page, [`${CH}.L02`, `${CH}.L03`]);
  await page.goto(`./play/?level=${CH}.L04`);
  await answerAndContinue(page);
  await expect(page.getByText('2 / 4')).toBeVisible();
  const prompt = await page.locator('.question-prompt').first().innerText();
  await page.reload();
  await expect(page.getByText('2 / 4')).toBeVisible();
  await expect(page.locator('.question-prompt').first()).toHaveText(prompt);
});

test('the challenge countdown pauses while the tab is hidden', async ({ page }) => {
  await seed(page, [`${CH}.L02`, `${CH}.L03`, `${CH}.L04`, `${CH}.L05`]);
  await page.goto(`./play/?level=${CH}.L06`);
  const value = page.locator('.countdown-value');
  await expect(value).toBeVisible();
  const setHidden = (hidden: boolean) =>
    page.evaluate((h) => {
      Object.defineProperty(document, 'hidden', { value: h, configurable: true });
      document.dispatchEvent(new Event('visibilitychange'));
    }, hidden);
  await setHidden(true);
  const paused = await value.innerText();
  await page.waitForTimeout(2500);
  await expect(value).toHaveText(paused);
  await setHidden(false);
  await page.waitForTimeout(1600);
  expect(parseInt(await value.innerText(), 10)).toBeLessThan(parseInt(paused, 10));
});

/** Every content box (maths, tables, options, questions) ends inside a 320 px screen, and maths and tables scroll. */
async function fitsPhone(page: Page, where: string) {
  const report = await page.evaluate(() => {
    const out: string[] = [];
    for (const el of document.querySelectorAll('.math-display, .math-inline, .table-wrap, .option, .question, .lesson-run, .question-run')) {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.right > 320.5) out.push(`${el.className} ends at ${Math.round(r.right)}`);
    }
    if (document.documentElement.scrollWidth > 320) out.push(`page is ${document.documentElement.scrollWidth} wide`);
    return out;
  });
  expect(report, where).toEqual([]);
}

test('play pages fit a 320px phone: long formulas, wide tables and long options stay inside', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await seed(page, [`${CH}.L02`, `${CH}.L03`]);
  await page.goto(`./play/?level=${CH}.L02`);
  await expect(page.getByRole('region', { name: 'Lesson' })).toBeVisible();
  const next = page.getByRole('button', { name: /^next$/i });
  for (let step = 1; ; step++) {
    await fitsPhone(page, `lesson step ${step}`);
    if (!(await next.isVisible())) break;
    await next.click();
  }
  await page.goto(`./play/?level=${CH}.L04`);
  for (let i = 0; i < 4; i++) {
    await page.locator('.question-prompt').first().waitFor();
    await fitsPhone(page, `question ${i + 1}`);
    await answerAndContinue(page);
  }
});

test('KaTeX fonts and play assets load under the base path', async ({ page }) => {
  const failures = collectFailures(page);
  await seed(page);
  await page.goto(`./play/?level=${CH}.L02`);
  await expect(page.locator('.katex').first()).toBeVisible();
  await page.waitForLoadState('networkidle');
  expect(failures).toEqual([]);
});
