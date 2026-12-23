// What the release check runs, and in what order (scripts/release-check.mjs runs it).
// Steps in one group run side by side; groups run one after another; a step's `after` runs when it passes, and its
// `again` runs once when it fails, after the computer has become calm.
// The two Next builds share apps/web/.next, so a build always runs alone in its group.

/** Paths whose change the browser tests cannot see differently: chapter content (checked by the unit tests and
 *  content:check), its hash pins, and docs. */
const CONTENT = [/^content\/src\//, /^content\/content-hash\.json$/, /^docs\//];

/** True when every changed file is chapter content or docs, so the browser tests can be skipped. */
export function contentOnly(files) {
  if (!files || files.length === 0) return false;
  return files.every((f) => CONTENT.some((re) => re.test(f)));
}

const pnpm = (name, ...args) => ({ name, cmd: 'pnpm', args });

/** The release check as groups of steps. quick: skip the test-site build and the browser tests. */
export function releaseSteps({ quick }) {
  const checks = [
    pnpm('lint', 'lint'),
    pnpm('typecheck', 'typecheck'),
    pnpm('content:check', 'content:check'),
    pnpm('unit tests', 'test'),
    pnpm('originality audit', 'audit:originality'),
    pnpm('coverage', 'coverage'),
  ];
  const e2e = ['test:e2e:pages', '--project=phone', '--project=laptop'];
  // Only the tests that failed, one at a time and without retries: a real fault fails again.
  const again = pnpm('failed browser tests again', ...e2e, '--last-failed', '--workers=1', '--retries=0');
  const browser = quick ? [] : [[pnpm('build:pages:test', 'build:pages:test')], [{ ...pnpm('browser tests', ...e2e, '--workers=3', '--retries=1'), again }]];
  const production = { ...pnpm('build:pages', 'build:pages'), after: { name: 'no test code', cmd: 'node', args: ['scripts/check-no-test-code.mjs', 'apps/web/out'] } };
  return [checks, ...browser, [production]];
}
