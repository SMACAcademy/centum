import { describe, expect, it } from 'vitest';
import { contentOnly, releaseSteps } from './release-plan.mjs';

describe('contentOnly: a change the browser tests cannot see differently', () => {
  it('is true when only chapter content, the content hash or docs changed', () => {
    expect(contentOnly(['content/src/phy12-13/handwritten.ts', 'content/content-hash.json', 'docs/syllabus-coverage.md'])).toBe(true);
  });

  it('is false when the app, a package, a script, the lockfile or a config changed', () => {
    for (const f of ['apps/web/src/app/page.tsx', 'packages/play/src/marking.ts', 'scripts/build-sw.mjs', 'pnpm-lock.yaml', 'package.json', 'next.config.ts', 'tests/e2e-pages/labs.spec.ts', 'content/package.json']) {
      expect(contentOnly(['content/src/phy12-01/cards.ts', f]), f).toBe(false);
    }
  });

  it('is false when nothing is known about the change (no live commit, or an empty list)', () => {
    expect(contentOnly(null)).toBe(false);
    expect(contentOnly([])).toBe(false);
  });
});

describe('releaseSteps', () => {
  type Step = { name: string; after?: Step };
  const names = (steps: Step[][]) => steps.flat().flatMap((s) => (s.after ? [s.name, s.after.name] : [s.name]));

  it('never runs two Next builds at once, nor a build beside the type check (they share apps/web/.next)', () => {
    for (const quick of [false, true]) {
      for (const group of releaseSteps({ quick })) {
        const here = group.map((s) => s.name);
        if (here.some((n) => n.startsWith('build'))) expect(here, here.join(', ')).toHaveLength(1);
      }
    }
  });

  it('runs one production build, never the plain local build', () => {
    const all = names(releaseSteps({ quick: false }));
    expect(all.filter((n) => n.startsWith('build')).sort()).toEqual(['build:pages', 'build:pages:test']);
  });

  it('a full run builds the test site and runs the browser tests on phone and laptop', () => {
    const steps = releaseSteps({ quick: false }).flat();
    const e2e = steps.find((s) => s.name === 'browser tests')!;
    expect(e2e.args.join(' ')).toMatch(/--project=phone --project=laptop/);
    // One retry, so a one-off flake does not block a deploy; release-check.mjs names every test that needed it.
    expect(e2e.args).toContain('--retries=1');
    expect(steps.map((s) => s.name)).toContain('build:pages:test');
  });

  it('browser tests that fail run once more by themselves, without retries, so a real fault fails again', () => {
    const e2e = releaseSteps({ quick: false }).flat().find((s) => s.name === 'browser tests')!;
    expect(e2e.again!.args).toEqual(expect.arrayContaining(['--last-failed', '--retries=0', '--workers=1', '--project=phone', '--project=laptop']));
    expect(releaseSteps({ quick: false }).flat().filter((s) => s.again).map((s) => s.name)).toEqual(['browser tests']);
  });

  it('a content-only run skips the test-site build and the browser tests, and keeps every other check', () => {
    const quick = names(releaseSteps({ quick: true }));
    expect(quick).not.toContain('build:pages:test');
    expect(quick).not.toContain('browser tests');
    for (const n of ['lint', 'typecheck', 'content:check', 'unit tests', 'originality audit', 'coverage', 'build:pages', 'no test code']) expect(quick).toContain(n);
  });

  it('the production build and its test-code check come last, in that order', () => {
    const groups = releaseSteps({ quick: false });
    expect(groups.at(-1)!.map((s) => s.name)).toEqual(['build:pages']);
    expect(groups.at(-1)![0]!.after?.name).toBe('no test code');
  });
});
