// Ported from CA_Foundation tests/unit/scripts/auditOriginality.test.ts, plus Centum cases.
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { auditPaths, denylistRequired } from './audit-originality';

/** A throwaway root holding the given files. */
function root(files: Record<string, string>): string {
  const dir = mkdtempSync(join(tmpdir(), 'audit-'));
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(join(dir, path, '..'), { recursive: true });
    writeFileSync(join(dir, path), text);
  }
  return dir;
}

describe('originality audit', () => {
  const licence = 'The name(s) of the Copyright Holder(s) or the Author(s) of the Font Software';

  it('flags a source reference in learner-facing files', () => {
    const dir = root({ 'apps/web/public/notes.txt': licence });
    expect(auditPaths(['apps/web/public/notes.txt'], [], { root: dir })).toEqual([{ file: 'apps/web/public/notes.txt', category: 'generic' }]);
  });

  it('leaves the font licence text alone, but still checks it against the denylist', () => {
    const dir = root({ 'apps/web/public/fonts/OFL.txt': `${licence}\nSome Listed Term` });
    expect(auditPaths(['apps/web/public/fonts/OFL.txt'], [], { root: dir })).toEqual([]);
    expect(auditPaths(['apps/web/public/fonts/OFL.txt'], ['some listed term'], { root: dir })).toEqual([
      { file: 'apps/web/public/fonts/OFL.txt', category: 'denylist' },
    ]);
  });
});

describe('denylistRequired', () => {
  it('requires the denylist with --require-denylist or in CI', () => {
    expect(denylistRequired(['--require-denylist'], {})).toBe(true);
    expect(denylistRequired([], { CI: 'true' })).toBe(true);
    expect(denylistRequired([], {})).toBe(false);
  });

  it('never requires it with --denylist-optional, the run inside npm run check', () => {
    expect(denylistRequired(['--denylist-optional'], { CI: 'true' })).toBe(false);
    expect(denylistRequired(['--denylist-optional', '--require-denylist'], {})).toBe(false);
  });

  // Centum (plan 1C Task 8): the book's own numbering and wording, in learner-facing files.
  it('flags "Example 3.4", "Exercise 3.10" and "Fig. 3.18" in content, but not "example" alone', () => {
    for (const phrase of ['as in Example 3.4', 'see Exercise 3.10', 'shown in Fig. 3.18', 'Figure 3.2 shows', 'the textbook says so']) {
      const dir = root({ 'content/src/phy12-03/lessons.ts': phrase });
      expect(auditPaths(['content/src/phy12-03/lessons.ts'], [], { root: dir }), phrase).toEqual([{ file: 'content/src/phy12-03/lessons.ts', category: 'generic' }]);
    }
    const clean = root({ 'content/src/phy12-03/lessons.ts': 'A worked example: two cells in series.' });
    expect(auditPaths(['content/src/phy12-03/lessons.ts'], [], { root: clean })).toEqual([]);
  });

  it('flags a denylisted name in a file name and prints no matched text', () => {
    const dir = root({ 'docs/zorblax-press-notes.md': 'clean' });
    expect(auditPaths(['docs/zorblax-press-notes.md'], ['Zorblax Press'], { root: dir })).toEqual([{ file: 'docs/zorblax-press-notes.md', category: 'filename' }]);
  });

  it('checks learner-facing code in apps/web, content and packages, not the plans and research docs', () => {
    const dir = root({ 'docs/research/x.md': 'page 12 of the syllabus', 'apps/web/src/a.tsx': 'page 12', 'packages/play/src/b.ts': 'study material' });
    const found = auditPaths(['docs/research/x.md', 'apps/web/src/a.tsx', 'packages/play/src/b.ts'], [], { root: dir });
    expect(found.map((f) => f.file)).toEqual(['apps/web/src/a.tsx', 'packages/play/src/b.ts']);
  });
});
