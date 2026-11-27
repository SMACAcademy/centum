import type { Page } from '@playwright/test';

/**
 * Collects every request the page could not load: network failures and responses of 400 or more.
 * Under the Pages base path, a file asked for at the domain root shows up here as a 404.
 */
export function collectFailures(page: Page): string[] {
  const failures: string[] = [];
  page.on('requestfailed', (req) => failures.push(`failed ${req.url()} (${req.failure()?.errorText ?? 'unknown'})`));
  page.on('response', (res) => {
    if (res.status() >= 400) failures.push(`${res.status()} ${res.url()}`);
  });
  return failures;
}
