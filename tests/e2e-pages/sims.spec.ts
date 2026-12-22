import { expect, test } from '@playwright/test';

/** Root-cause panel S1–S2: a chapter opens on its live simulation, and the simulation opens full screen. */
test('a chapter page opens with its lab live in Play, and Open full screen opens the lab page', async ({ page }) => {
  await page.goto('./start/');
  await page.waitForFunction(() => 'seedLearner' in ((window as unknown as { __centum?: object }).__centum ?? {}));
  await page.evaluate(() => (window as unknown as { __centum: { seedLearner(f: unknown): Promise<string> } }).__centum.seedLearner({ nickname: 'Asha', classLevel: 'XII' }));

  await page.goto('./learn/chapter/?id=phy12-03');
  const sim = page.getByRole('region', { name: /chapter simulation/i });
  await expect(sim.getByRole('tab', { name: 'Play', selected: true })).toBeVisible();
  await expect(sim.locator('canvas').first()).toBeVisible();
  const twoCells = sim.getByRole('group', { name: 'What to show' }).getByRole('button', { name: /two cells/i });
  await twoCells.click();
  await expect(twoCells).toHaveAttribute('aria-pressed', 'true');
  // The levels are still there, under the lab.
  await expect(page.getByRole('list', { name: /ladder/i })).toBeVisible();

  await sim.getByRole('link', { name: /open full screen/i }).click();
  await expect(page).toHaveURL(/\/lab\/\?chapter=phy12-03&lab=phy12-03\.lab\.cell/);
  await expect(page.getByRole('heading', { level: 1, name: 'Current Electricity' })).toBeVisible();
  await expect(page.getByRole('tab', { name: 'Play', selected: true })).toBeVisible();
  await expect(page.locator('canvas').first()).toBeVisible();
  await expect(page.getByRole('navigation', { name: /levels in this chapter/i })).toBeVisible();
});

/** Root-cause panel N2: a concept opens on one page, led by its lab, and leads on to the next concept. */
test('a concept on the chapter page opens its own page with the lab, the lesson and a way on', async ({ page }) => {
  await page.goto('./start/');
  await page.waitForFunction(() => 'seedLearner' in ((window as unknown as { __centum?: object }).__centum ?? {}));
  await page.evaluate(() => (window as unknown as { __centum: { seedLearner(f: unknown): Promise<string> } }).__centum.seedLearner({ nickname: 'Asha', classLevel: 'XII' }));

  await page.goto('./learn/chapter/?id=phy12-11');
  await page.getByRole('link', { name: /experimental study: intensity, collector potential/i }).click();
  await expect(page).toHaveURL(/\/learn\/concept\/\?chapter=phy12-11&concept=photocurrent/);
  const lab = page.getByRole('complementary', { name: /simulation/i });
  await expect(lab.getByRole('tab', { name: 'Play', selected: true })).toBeVisible();
  await expect(lab.locator('canvas').first()).toBeVisible();
  await expect(page.locator('.concept-body').getByText('Why it works')).toBeVisible();
  await page.getByRole('link', { name: /next: frequency and the stopping potential/i }).click();
  await expect(page).toHaveURL(/concept=frequency-effect/);
  await expect(page.getByRole('heading', { level: 1, name: /frequency and the stopping potential/i })).toBeVisible();
});
