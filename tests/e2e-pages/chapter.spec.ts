import { expect, test, type Page } from '@playwright/test';
import { checkAndContinue } from './helpers';

/** Plan 1C Task 13: the first real chapter, XII-3 Current Electricity, as a student meets it. */
const CH = 'phy12-03';

async function seed(page: Page, classLevel: 'XI' | 'XII' = 'XII', events: unknown[] = []) {
  await page.goto('./start/');
  await page.waitForFunction(() => 'seedLearner' in ((window as unknown as { __centum?: object }).__centum ?? {}));
  await page.evaluate(
    ([c, e]) => (window as unknown as { __centum: { seedLearner(f: unknown): Promise<string> } }).__centum.seedLearner({ nickname: 'Asha', classLevel: c, events: e }),
    [classLevel, events] as const,
  );
}

const passedLevel = (levelId: string, i: number) => ({
  type: 'level_result',
  at: Date.now() - 60_000 + i,
  payload: { sessionId: `seed:${levelId}`, levelId, chapterId: CH, score: 1, max: 1, passed: true, stars: 3, questionIds: [] },
});

test('Current Electricity appears in Learn for a Class 12 Physics learner and opens', async ({ page }) => {
  await seed(page, 'XII');
  await page.goto('./learn/');
  await page.getByRole('link', { name: /current electricity/i }).click();
  await expect(page.getByRole('heading', { name: 'Current Electricity' })).toBeVisible();
  await expect(page.getByRole('link', { name: /discover: a real cell/i })).toBeVisible();
});

test('a Class 11 learner can browse it under Class 12, but Home never sends them to it', async ({ page }) => {
  await seed(page, 'XI');
  await page.goto('./home/');
  await expect(page.getByRole('heading', { name: /hello, asha/i })).toBeVisible();
  for (const link of await page.getByRole('link').all()) expect(await link.getAttribute('href')).not.toMatch(/phy12-03/);
  // Home leads them into their own Class 11 chapters instead (XI-2 and XI-3, 23 Dec).
  await expect(page.locator('a[href*="phy11-0"]').first()).toBeVisible();
  await page.goto('./learn/');
  await expect(page.getByRole('link', { name: /current electricity/i })).toBeVisible();
});

test('an easy level plays end to end', async ({ page }) => {
  await seed(page, 'XII', [passedLevel(`${CH}.L01`, 0), passedLevel(`${CH}.L02`, 1), passedLevel(`${CH}.L03`, 2), passedLevel(`${CH}.L04`, 3)]);
  await page.goto(`./play/?level=${CH}.L05`);
  for (let i = 0; i < 6; i++) {
    await page.locator('.question-prompt').first().waitFor();
    const box = page.getByRole('textbox', { name: /your answer/i });
    if (await box.isVisible()) {
      await box.fill('1');
      const unit = page.getByRole('combobox');
      if (await unit.isVisible()) await unit.selectOption({ index: 1 });
    } else await page.getByRole('radio').first().click();
    await checkAndContinue(page);
  }
  await expect(page.getByRole('heading', { name: /passed|not passed|level complete|result/i }).first()).toBeVisible();
});

test('the quick sheet opens, lists the formulas and ticks its checklist item', async ({ page }) => {
  await seed(page, 'XII');
  await page.goto(`./learn/chapter/?id=${CH}`);
  await page.getByRole('link', { name: /quick sheet/i }).click();
  await expect(page.getByRole('heading', { name: 'Formulas' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Balanced bridge' })).toBeVisible();
  await expect(page.getByRole('region', { name: /full-marks checklist/i }).getByText(/read the quick sheet.*\(done\)/i)).toBeVisible();
});
