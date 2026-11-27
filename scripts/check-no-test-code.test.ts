import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { findTestCode } from './check-no-test-code.mjs';

function folder(files: Record<string, string>): string {
  const root = mkdtempSync(join(tmpdir(), 'centum-leak-'));
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(join(root, path, '..'), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  return root;
}

describe('check-no-test-code', () => {
  it('finds the test bridge, the seeding call and fixture content', () => {
    const out = folder({ '_next/static/chunks/a.js': 'window.__centum={}', 'b.js': 'seedLearner()', 'c/d.txt': 'summary: centum-fixture' });
    expect(findTestCode(out).map((f) => f.marker).sort()).toEqual(['__centum', 'centum-fixture', 'seedLearner']);
  });

  it('finds the demo chapter id, which survives minification', () => {
    expect(findTestCode(folder({ 'x.js': 'load("phy12-99.speed-numeric")' })).map((f) => f.marker)).toEqual(['phy12-99']);
  });

  it('passes a clean export', () => {
    expect(findTestCode(folder({ 'index.html': '<h1>Centum</h1>', '_next/x.js': 'console.log(1)' }))).toEqual([]);
  });
});
