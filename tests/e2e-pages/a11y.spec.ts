import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { createProfile } from './helpers';

for (const scheme of ['dark', 'light'] as const) {
  test(`axe finds no serious or critical violations (${scheme})`, async ({ browser }) => {
    const context = await browser.newContext({ colorScheme: scheme });
    const page = await context.newPage();
    for (const path of ['./', './start/', './home/', './lab/?chapter=phy12-03&lab=phy12-03.lab.cell', './learn/concept/?chapter=phy12-11&concept=photocurrent', './exam/', './exam/run/', './exam/result/', './exam/drill/', './progress/', './settings/']) {
      if (path === './home/') await createProfile(page);
      else await page.goto(path, { waitUntil: 'domcontentloaded' });
      await expect(page.locator('h1').first()).toBeVisible();
      const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
      const serious = violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${v.id}: ${v.help}`);
      expect(serious, path).toEqual([]);
    }
    await context.close();
  });
}

test('the whole create-profile flow works with the keyboard only', async ({ page }) => {
  await page.goto('./start/', { waitUntil: 'domcontentloaded' });
  const nickname = page.getByLabel(/nickname/i);
  await expect(nickname).toBeVisible();
  for (let i = 0; i < 15 && !(await nickname.evaluate((el) => el === document.activeElement)); i++) await page.keyboard.press('Tab');
  await expect(nickname).toBeFocused();
  await page.keyboard.type('Kavin');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: /hello, kavin/i })).toBeVisible();
});
