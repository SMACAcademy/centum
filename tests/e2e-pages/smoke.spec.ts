import { expect, test } from '@playwright/test';
import { collectFailures } from './failures';

test('home loads under the base path with no failed requests', async ({ page }) => {
  const failures = collectFailures(page);
  await page.goto('./');
  await expect(page.getByRole('heading', { name: 'Centum' })).toBeVisible();
  await page.waitForLoadState('networkidle');
  expect(failures).toEqual([]);
});
