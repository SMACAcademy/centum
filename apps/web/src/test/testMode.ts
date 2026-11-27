/** Test-only switches exist only in the test build (pnpm build:pages:test); the production build inlines '' here. */
export function isTestMode(): boolean {
  return process.env.NEXT_PUBLIC_TEST_MODE === '1';
}
