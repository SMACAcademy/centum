import { expect, type Page } from '@playwright/test';

/** Creates a profile from the learner chooser (/start/) and waits for Home. */
export async function createProfile(page: Page, nickname = 'Asha'): Promise<void> {
  await page.goto('./start/');
  await page.getByLabel(/nickname/i).fill(nickname);
  await page.getByRole('button', { name: /start learning/i }).click();
  await expect(page.getByRole('heading', { name: new RegExp(`hello, ${nickname}`, 'i') })).toBeVisible();
}

/** The site's pages, relative to the base path: the landing (the root), the chooser, then the app. */
export const APP_PAGES = ['./', './start/', './home/', './learn/', './lab/?chapter=phy12-03&lab=phy12-03.lab.cell', './learn/concept/?chapter=phy12-11&concept=photocurrent', './practice/', './exam/', './exam/run/', './exam/result/', './exam/drill/', './progress/', './settings/'];

/**
 * Checks the answer and moves on. On the early levels a wrong first answer gets one more try (plan Phase A,
 * Ruling 4). Check stays off until the answer changes, so on a retry another option is picked (or another number
 * typed) and checked, then Next is pressed. `retryWith` picks the second answer itself, for a test that needs it
 * to be wrong (or right) on purpose.
 */
export async function checkAndContinue(page: Page, retryWith?: () => Promise<void>): Promise<void> {
  const check = page.getByRole('button', { name: /check answer/i });
  const next = page.getByRole('button', { name: /next question|see result/i });
  const retry = page.getByTestId('retry');
  await check.click();
  await expect(next.or(retry)).toBeVisible();
  if (await retry.isVisible() && retryWith) {
    await retryWith();
    await check.click();
  } else if (await retry.isVisible()) {
    const other = page.locator('[role="radio"][aria-checked="false"]').first();
    if ((await other.count()) > 0) await other.click();
    else await page.getByRole('textbox', { name: /your answer/i }).fill('2');
    await check.click();
  }
  await next.click();
}
