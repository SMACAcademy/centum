import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { collectFailures } from './failures';

/** The exam room on the demo chapter (plan Phase B W4 Task 5). */
const DEMO = 'Demo chapter (test only)';
/** The demo chapter's title, for a pattern (its brackets matched as written). */
const DEMO_PATTERN = DEMO.replace(/[()]/g, '\\$&');
/** The demo chapter's integer question (answer 5): always in its chapter test, whose pool is smaller than 20. */
const INTEGER = '[data-question-id="hw:phy12-99:06"]';

async function seed(page: Page) {
  await page.goto('./start/');
  await page.waitForFunction(() => 'seedLearner' in ((window as unknown as { __centum?: object }).__centum ?? {}));
  await page.evaluate(() => (window as unknown as { __centum: { seedLearner(f: unknown): Promise<string> } }).__centum.seedLearner({ nickname: 'Asha' }));
}

/** Answers the question shown, right or wrong: the first option, the first box, or 1 typed in. */
async function answerShown(page: Page) {
  await page.locator('.question-prompt').first().waitFor();
  const radio = page.getByRole('radio').first();
  const box = page.getByRole('checkbox').first();
  if (await radio.isVisible()) await radio.click();
  else if (await box.isVisible()) await box.check();
  else await page.getByRole('textbox', { name: /your answer/i }).fill('1');
}

/** The time left on the test's clock, in seconds. */
async function secondsLeft(page: Page): Promise<number> {
  const text = (await page.getByRole('timer').textContent()) ?? '';
  return text
    .trim()
    .split(':')
    .map(Number)
    .reduce((total, part) => total * 60 + part, 0);
}

async function noSeriousAxe(page: Page, what: string, exclude: string[] = []) {
  const builder = new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']);
  for (const selector of exclude) builder.exclude(selector);
  const { violations } = await builder.analyze();
  const serious = violations
    .filter((v) => v.impact === 'serious' || v.impact === 'critical')
    .map((v) => `${v.id}: ${v.help} (${v.nodes.map((n) => n.target.join(' ')).join('; ')})`);
  expect(serious, what).toEqual([]);
}

async function fitsTheScreen(page: Page, what: string) {
  const [scroll, width] = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
  expect(scroll, what).toBeLessThanOrEqual(width);
}

test('a chapter test: answer two, mark one, reload with the same clock, submit, see the analysis, then the wrong answer in Mistakes', async ({ page }) => {
  const failures = collectFailures(page);
  await seed(page);
  await page.goto('./exam/');
  await page.getByRole('button', { name: `Start the chapter test: ${DEMO}` }).click();
  const rules = page.getByRole('region', { name: `Chapter test: ${DEMO}` });
  await expect(rules.getByText(/clock keeps running/i)).toBeVisible();
  await rules.getByRole('button', { name: 'Start the test' }).click();

  const first = page.getByRole('heading', { name: /^Question 1 of \d+$/ });
  await expect(first).toBeVisible();
  const total = Number(/of (\d+)/.exec((await first.textContent()) ?? '')?.[1]);
  expect(total).toBeGreaterThan(2);

  await answerShown(page);
  await page.getByRole('button', { name: 'Save & next' }).click();
  await expect(page.getByRole('heading', { name: `Question 2 of ${total}` })).toBeVisible();
  await answerShown(page);
  const mark = page.getByRole('button', { name: 'Mark for review' });
  await mark.click();
  await expect(mark).toHaveAttribute('aria-pressed', 'true');
  await fitsTheScreen(page, 'the test');

  // Reload: the same question, the same answers, and the clock goes on from the same deadline.
  const before = await secondsLeft(page);
  await page.reload();
  await expect(page.getByRole('heading', { name: `Question 2 of ${total}` })).toBeVisible();
  const after = await secondsLeft(page);
  expect(after).toBeLessThanOrEqual(before);
  expect(after).toBeGreaterThan(before - 30);
  await expect(page.getByRole('button', { name: 'Mark for review' })).toHaveAttribute('aria-pressed', 'true');

  // The palette: beside the question on a laptop, a sheet on a phone.
  const toggle = page.getByRole('button', { name: 'Question palette' });
  const sheet = await toggle.isVisible();
  if (sheet) await toggle.click();
  await expect(page.getByRole('button', { name: 'Question 1, answered', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Question 2, answered and marked for review, current', exact: true })).toBeVisible();
  await expect(page.getByRole('list', { name: 'Legend' })).toContainText('Answered: 1');
  await noSeriousAxe(page, 'the test, palette shown');
  if (sheet) {
    await page.keyboard.press('Escape');
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  }

  // A sure wrong answer: the integer question, answered 1.
  for (let i = 0; i < total && !(await page.locator(INTEGER).isVisible()); i++) await page.getByRole('button', { name: 'Save & next' }).click();
  await page.getByRole('textbox', { name: /your answer/i }).fill('1');

  await page.getByRole('button', { name: 'Submit test' }).click();
  const confirm = page.getByRole('region', { name: 'Submit the test?' });
  await expect(confirm.getByText(`Not visited: `, { exact: false })).toBeVisible();
  await confirm.getByRole('button', { name: 'Submit now' }).click();

  await expect(page).toHaveURL(/\/exam\/result\/\?id=/);
  await expect(page.getByRole('heading', { level: 1, name: `Chapter test: ${DEMO}` })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Your marks' })).toContainText(/Marks/);
  await expect(page.getByRole('region', { name: 'Time per question' }).getByRole('listitem')).toHaveCount(total);
  const integer = page.getByRole('article').filter({ has: page.locator(INTEGER) });
  await expect(integer.getByRole('heading', { level: 3 }).first()).toContainText('Wrong');
  await fitsTheScreen(page, 'the result');
  // Known, and not the exam room's: a wide inline formula inside a checked (disabled) option scrolls in its own box
  // with nothing focusable in it, on a phone. Practice shows the same after Check answer; see the W4 report.
  await noSeriousAxe(page, 'the result', ['.review-item .option .math-inline']);

  await page.getByRole('link', { name: 'Mistakes', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Mistakes' })).toBeVisible();
  await expect(page.locator(INTEGER)).toBeVisible();
  // The test is listed on the Progress page, which links back to its analysis.
  await page.goto('./progress/');
  await page.getByRole('link', { name: new RegExp(`Chapter test: ${DEMO_PATTERN}.*see the analysis`) }).click();
  await expect(page.getByRole('heading', { level: 1, name: `Chapter test: ${DEMO}` })).toBeVisible();
  expect(failures).toEqual([]);
});

test('the formula drill runs to the end, and its result lists the formulas it asked', async ({ page }) => {
  await seed(page);
  await page.goto('./exam/');
  await page.getByRole('link', { name: `Start the formula drill: ${DEMO}` }).click();
  await page.getByRole('button', { name: 'Start the drill' }).click();
  const options = page.getByRole('group', { name: 'Pick the formula' }).getByRole('button');
  for (let i = 1; i <= 4; i++) {
    await expect(page.getByText(`Formula ${i} of 4`)).toBeVisible();
    await expect(options).toHaveCount(4);
    if (i === 1) await noSeriousAxe(page, 'the drill');
    await options.first().click();
  }
  await expect(page.getByRole('heading', { name: 'Drill over' })).toBeVisible();
  await expect(page.getByText(/^\d \/ 4$/)).toBeVisible();
  await page.getByRole('link', { name: 'See every formula' }).click();
  await expect(page).toHaveURL(/\/exam\/result\/\?id=/);
  await expect(page.getByRole('heading', { level: 1, name: `Formula drill: ${DEMO}` })).toBeVisible();
  await expect(page.getByRole('list', { name: 'The formulas it asked' }).getByRole('listitem')).toHaveCount(4);
});
