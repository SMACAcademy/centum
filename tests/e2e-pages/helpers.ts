import { expect, type Page } from '@playwright/test';

/** Creates a profile from the learner chooser (/start/) and waits for Home. */
export async function createProfile(page: Page, nickname = 'Asha'): Promise<void> {
  await page.goto('./start/');
  await page.getByLabel(/nickname/i).fill(nickname);
  await page.getByRole('button', { name: /start learning/i }).click();
  await expect(page.getByRole('heading', { name: new RegExp(`hello, ${nickname}`, 'i') })).toBeVisible();
}

/** The site's pages, relative to the base path: the landing (the root), the chooser, then the app. */
export const APP_PAGES = ['./', './start/', './home/', './learn/', './practice/', './exam/', './settings/'];

/**
 * Checks the answer and moves on. On the early levels a wrong first answer gets one more try (plan Phase A,
 * Ruling 4), so the answer is checked a second time when the retry box shows, then Next is pressed.
 */
export async function checkAndContinue(page: Page): Promise<void> {
  const check = page.getByRole('button', { name: /check answer/i });
  const next = page.getByRole('button', { name: /next question|see result/i });
  const retry = page.getByTestId('retry');
  await check.click();
  await expect(next.or(retry)).toBeVisible();
  if (await retry.isVisible()) await check.click();
  await next.click();
}
