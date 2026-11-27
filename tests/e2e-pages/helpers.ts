import { expect, type Page } from '@playwright/test';

/** Creates a profile from the start page and waits for Home. */
export async function createProfile(page: Page, nickname = 'Asha'): Promise<void> {
  await page.goto('./');
  await page.getByLabel(/nickname/i).fill(nickname);
  await page.getByRole('button', { name: /start learning/i }).click();
  await expect(page.getByRole('heading', { name: new RegExp(`hello, ${nickname}`, 'i') })).toBeVisible();
}

/** The app's pages, relative to the base path. */
export const APP_PAGES = ['./', './home/', './learn/', './practice/', './exam/', './settings/'];
