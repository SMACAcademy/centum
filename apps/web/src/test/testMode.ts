/** Test-only switches exist only in the test build (pnpm build:pages:test); the production build inlines '' here. */
export function isTestMode(): boolean {
  return process.env.NEXT_PUBLIC_TEST_MODE === '1';
}

/**
 * In the test build, a browser test turns the service worker on for a page load with `?__sw=1`, so every other test
 * runs without a cache in the way. Always false in production, where the worker is always on.
 */
export function testAsksForServiceWorker(search: string): boolean {
  return isTestMode() && new URLSearchParams(search).get('__sw') === '1';
}
