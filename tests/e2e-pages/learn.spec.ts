import { expect, test, type Page } from '@playwright/test';
import { checkAndContinue } from './helpers';

const CH = 'phy12-99';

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

/**
 * Plays the current question. On the slope question (hand-written MCQ) it picks `slope` ('right' or 'wrong');
 * other questions get any answer.
 */
async function answer(page: Page, slope: 'right' | 'wrong') {
  await page.locator('.question-prompt').first().waitFor();
  const prompt = await page.locator('.question-prompt').first().innerText();
  if (/slope of the line/i.test(prompt)) {
    await page.getByRole('radio', { name: slope === 'right' ? /the speed/i : /the distance covered/i }).click();
    // A wrong answer on an early level gets one more try; a second wrong choice keeps it a mistake, recorded as that choice's.
    if (slope === 'wrong') return checkAndContinue(page, () => page.getByRole('radio', { name: /the acceleration/i }).click());
  } else {
    const model = page.getByRole('button', { name: /show the model answer/i });
    if (await model.isVisible()) await model.click();
    const radio = page.getByRole('radio').first();
    if (await radio.isVisible()) await radio.click();
    const box = page.getByRole('textbox', { name: /your answer/i });
    if (await box.isVisible()) await box.fill('1');
  }
  await checkAndContinue(page);
}

test('the Home continue card says why and opens the next level', async ({ page }) => {
  await seed(page);
  await page.goto('./home/');
  await expect(page.getByText(/why this\?/i)).toBeVisible();
  await page.getByRole('link', { name: /^go$/i }).click();
  // The first level of whichever chapter Home recommends (the staged XII-3 shows in test builds too).
  await expect(page).toHaveURL(/play\/\?level=phy12-\d\d\.L01/);
});

test('a wrong answer appears in Mistakes and clears only after a correct answer in a later session', async ({ page }) => {
  await seed(page, [`${CH}.L02`, `${CH}.L03`]);
  await page.goto(`./play/?level=${CH}.L04`);
  for (let i = 0; i < 4; i++) await answer(page, 'wrong');
  await page.goto('./practice/mistakes/');
  await expect(page.getByText(/confused with a velocity–time graph/i).first()).toBeVisible();
  const before = await page.getByText(/to clear ·/).innerText();

  await page.getByRole('button', { name: /review these mistakes/i }).click();
  const count = Number(/(\d+) to clear/.exec(before)?.[1] ?? 0);
  for (let i = 0; i < count; i++) await answer(page, 'right');
  await expect(page.getByRole('heading', { name: /review done/i })).toBeVisible();
  await page.getByRole('button', { name: /back to mistakes/i }).click();
  await expect(page.getByText(/confused with a velocity–time graph/i)).toHaveCount(0);
  await expect(page.getByText(/[1-9]\d* cleared so far/)).toBeVisible();
});

test('the daily goal ring fills after XP is earned', async ({ page }) => {
  await seed(page);
  await page.goto(`./play/?level=${CH}.L02`);
  await expect(page.getByRole('region', { name: 'Lesson' })).toBeVisible();
  const next = page.getByRole('button', { name: /^next$/i });
  while (await next.isVisible()) await next.click();
  await page.getByRole('button', { name: /finish lesson/i }).click();
  await expect(page.getByRole('heading', { name: /lesson complete/i })).toBeVisible();
  await page.goto('./home/');
  await expect(page.getByRole('img', { name: /today's xp towards your goal: [1-9]\d* of 100/i })).toBeVisible();
});

test('two tabs: a level passed in tab A moves the Next mark in tab B without a reload', async ({ page, context }) => {
  await seed(page, [`${CH}.L01`, `${CH}.L02`]);
  const tabB = await context.newPage();
  await tabB.goto(`./learn/chapter/?id=${CH}`);
  const row = (name: RegExp) => tabB.locator('li.lvl', { has: tabB.getByRole('link', { name }) });
  await expect(row(/cards/i).locator('.lvl-tag')).toHaveText('Next');

  await page.goto(`./play/?level=${CH}.L03`);
  await expect(page.getByRole('button', { name: /show answer/i })).toBeVisible();
  const show = page.getByRole('button', { name: /show answer/i });
  const done = page.getByRole('heading', { name: /cards done/i });
  for (let i = 0; i < 10; i++) {
    // Each grade is saved before the next card shows, so wait for the next card or the end.
    await expect(show.or(done)).toBeVisible();
    if (await done.isVisible()) break;
    await show.click();
    await page.getByRole('button', { name: /^good$/i }).click();
  }
  await expect(page.getByRole('heading', { name: /cards done/i })).toBeVisible();
  await expect(row(/recognise/i).locator('.lvl-tag')).toHaveText('Next');
  await expect(row(/cards/i).locator('.lvl-tag')).toHaveText('Done');
});

test('the chapter page opens every level and offers a test-out', async ({ page }) => {
  await seed(page);
  await page.goto(`./learn/chapter/?id=${CH}`);
  await expect(page.getByRole('link', { name: /challenge/i })).toBeVisible();
  await expect(page.getByText(/locked/i)).toHaveCount(0);
  // The demo chapter has no checkpoint; a real one offers the test-out under its ladder.
  await page.goto('./learn/chapter/?id=phy12-03');
  await expect(page.getByRole('link', { name: /test out: take the checkpoint/i })).toBeVisible();
  await page.goto('./settings/');
  await expect(page.getByLabel(/unlock all levels/i)).toHaveCount(0);
});
