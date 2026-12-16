import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/** No stand-ins left from before the new question kinds merged (Phase B fix pass, review Minor 12). */
const dir = import.meta.dirname;
const shipped = readdirSync(dir).filter((f) => f.endsWith('.ts') && !f.endsWith('.test.ts') && f !== 'test-fixtures.ts');
const source = (f: string) => readFileSync(join(dir, f), 'utf8');

describe('the exam package has no leftover stand-ins', () => {
  it('reads a question’s case study from its type, with no casts and no "until W2" notes', () => {
    for (const f of shipped) {
      expect(source(f), f).not.toMatch(/as unknown as/);
      expect(source(f), f).not.toMatch(/W2 adds|until it merges/);
    }
  });

  it('names no kind union of its own: the schema has every exam kind', () => {
    expect(source('patterns.ts')).not.toMatch(/ExamQuestionKind/);
    expect(source('index.ts')).not.toMatch(/ExamQuestionKind/);
  });

  it('uses @centum/learning only in tests, so it is a dev dependency', () => {
    const pkg = JSON.parse(readFileSync(join(dir, '..', 'package.json'), 'utf8')) as { dependencies?: Record<string, string>; devDependencies?: Record<string, string> };
    expect(pkg.dependencies?.['@centum/learning']).toBeUndefined();
    expect(pkg.devDependencies?.['@centum/learning']).toBe('workspace:*');
    for (const f of shipped) expect(source(f), f).not.toMatch(/@centum\/learning/);
  });
});
