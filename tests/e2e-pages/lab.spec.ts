import { expect, test, type Page } from '@playwright/test';

/** Plan 1C Task 13: the XII-3 Discover lab in each mode, by keyboard, at 320 px and with reduced motion. */
const CH = 'phy12-03';
const LAB = `./play/?level=${CH}.L01`;

async function seed(page: Page, classLevel: 'XI' | 'XII' = 'XII') {
  await page.goto('./start/');
  await page.waitForFunction(() => 'seedLearner' in ((window as unknown as { __centum?: object }).__centum ?? {}));
  await page.evaluate((c) => (window as unknown as { __centum: { seedLearner(f: unknown): Promise<string> } }).__centum.seedLearner({ nickname: 'Asha', classLevel: c }), classLevel);
}

async function openLab(page: Page) {
  await seed(page);
  await page.goto(LAB);
  await expect(page.getByRole('tablist', { name: /lab views/i })).toBeVisible();
}

const setVar = async (page: Page, name: RegExp, value: number) => {
  const box = page.getByRole('textbox', { name }).or(page.getByRole('spinbutton', { name })).first();
  await box.fill(String(value));
  await box.press('Enter');
};

test('Watch plays through every step', async ({ page }) => {
  await openLab(page);
  await page.getByRole('tab', { name: 'Watch' }).click();
  const next = page.getByRole('button', { name: /^next$/i });
  for (let i = 0; i < 12 && (await next.isEnabled()); i++) await next.click();
  await expect(page.getByText(/step 6 of 6/i)).toBeVisible();
  await expect(page.getByText(/that is the whole story/i)).toBeVisible();
});

test('Play: a slider moved by keyboard changes the readings', async ({ page }) => {
  await openLab(page);
  await page.getByRole('tab', { name: 'Play' }).click();
  const values = page.getByRole('group', { name: /live values/i });
  const before = await values.innerText();
  const slider = page.getByRole('slider', { name: /load/i });
  await slider.focus();
  for (let i = 0; i < 6; i++) await slider.press('ArrowLeft');
  await expect.poll(() => values.innerText()).not.toBe(before);
});

test('each activity completes and Finish lab passes the Discover level once', async ({ page }) => {
  await openLab(page);
  await page.getByRole('tab', { name: 'Activities' }).click();
  // Observe: drive the cell hard, nearly open, matched, then join two cells in parallel.
  await page.getByRole('tab', { name: 'Play' }).click();
  await setVar(page, /^load in ohms/i, 0.5);
  await setVar(page, /^load in ohms/i, 50);
  await setVar(page, /^load in ohms/i, 1);
  await page.getByRole('button', { name: /^parallel$/i }).click();
  await page.getByRole('tab', { name: 'Activities' }).click();
  await expect(page.getByText(/observe: 4 of 4 done/i)).toBeVisible();
  // Predict: one prediction is enough.
  await page.getByRole('tab', { name: 'Predict' }).click();
  await page.getByRole('group', { name: /your prediction/i }).first().getByRole('button', { name: /decrease/i }).click();
  await expect(page.getByText(/predict: 1 of 4 made/i)).toBeVisible({ timeout: 60_000 });
  // The load is matched to r now (1 Ω), but an unopened challenge must not count (final review, Important 1).
  await expect(page.getByText(/challenge: 0 of 2 solved/i)).toBeVisible();
  // Challenge: the most power, at R = r = 1.5 Ω.
  await page.getByRole('tab', { name: 'Challenge' }).click();
  await page.getByRole('button', { name: /the most power/i }).click();
  await page.getByRole('tab', { name: 'Play' }).click();
  await setVar(page, /^load in ohms/i, 1.5);
  await page.getByRole('tab', { name: 'Activities' }).click();
  await expect(page.getByText(/challenge: 1 of 2 solved/i)).toBeVisible();
  const finish = page.getByRole('button', { name: /finish lab/i });
  await finish.dblclick();
  await expect(page.getByRole('heading', { name: /lab complete/i })).toBeVisible();
  // One level result, not two.
  const results = await page.evaluate(async () => {
    const req = indexedDB.open('centum');
    const db: IDBDatabase = await new Promise((ok, err) => {
      req.onsuccess = () => ok(req.result);
      req.onerror = () => err(req.error);
    });
    const names = [...db.objectStoreNames];
    const store = names.find((n) => /event/i.test(n)) ?? names[0]!;
    const all: { type: string; payload: { levelId?: string } }[] = await new Promise((ok) => {
      const r = db.transaction(store).objectStore(store).getAll();
      r.onsuccess = () => ok(r.result as never);
    });
    return all.filter((e) => e.type === 'level_result' && e.payload.levelId === 'phy12-03.L01').length;
  });
  expect(results).toBe(1);
});

/** How long a prediction's experiment takes from the choice to its result. */
async function experimentMs(page: Page): Promise<number> {
  await openLab(page);
  await page.getByRole('tab', { name: 'Activities' }).click();
  await page.getByRole('tab', { name: 'Predict' }).click();
  const started = Date.now();
  await page.getByRole('group', { name: /your prediction/i }).first().getByRole('button', { name: /decrease/i }).click();
  await expect(page.getByText(/predict: 1 of 4 made/i)).toBeVisible({ timeout: 60_000 });
  return Date.now() - started;
}

// The 1C review found the old still-picture test could not fail (nothing in the cell lab animates at rest). An
// experiment run animates for 1.8 s; with reduced motion it jumps straight to the result (ui/lab/experiment.ts).
test('an experiment animates with full motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  expect(await experimentMs(page)).toBeGreaterThanOrEqual(1500);
});

test('with reduced motion an experiment jumps straight to its result', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect(await experimentMs(page)).toBeLessThan(1200);
});

test('the lab fits a 320 px phone with no sideways scroll', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await openLab(page);
  for (const tab of ['Watch', 'Play', 'Activities']) {
    await page.getByRole('tab', { name: tab }).click();
    expect(await page.evaluate(() => document.documentElement.scrollWidth), tab).toBeLessThanOrEqual(320);
  }
});
