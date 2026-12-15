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
