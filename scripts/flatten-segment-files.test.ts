import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { flattenSegmentFiles } from './flatten-segment-files.mjs';

function tree(files: Record<string, string>): string {
  const root = mkdtempSync(join(tmpdir(), 'centum-out-'));
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(join(root, path, '..'), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  return root;
}

describe('flattenSegmentFiles', () => {
  it('moves a nested segment file to the dotted name the router requests', () => {
    const out = tree({ 'home/__next.!KGFwcCk/home/__PAGE__.txt': 'page data', 'home/__next._tree.txt': 'tree' });
    expect(flattenSegmentFiles(out)).toBe(1);
    expect(readFileSync(join(out, 'home/__next.!KGFwcCk.home.__PAGE__.txt'), 'utf8')).toBe('page data');
    expect(existsSync(join(out, 'home/__next.!KGFwcCk'))).toBe(false);
    expect(readFileSync(join(out, 'home/__next._tree.txt'), 'utf8')).toBe('tree');
  });

  it('handles a single nested level', () => {
    const out = tree({ '_not-found/__next._not-found/__PAGE__.txt': 'x' });
    expect(flattenSegmentFiles(out)).toBe(1);
    expect(existsSync(join(out, '_not-found/__next._not-found.__PAGE__.txt'))).toBe(true);
  });

  it('leaves an export that is already flat untouched (the Linux build)', () => {
    const out = tree({ 'home/__next.!KGFwcCk.home.__PAGE__.txt': 'ok', '__next.__PAGE__.txt': 'root', 'home/index.html': '<html>' });
    expect(flattenSegmentFiles(out)).toBe(0);
    expect(readFileSync(join(out, 'home/__next.!KGFwcCk.home.__PAGE__.txt'), 'utf8')).toBe('ok');
  });

  it('never touches folders that are not segment folders', () => {
    const out = tree({ '_next/static/chunks/a.js': 'js', 'settings/index.html': '<html>' });
    expect(flattenSegmentFiles(out)).toBe(0);
    expect(existsSync(join(out, '_next/static/chunks/a.js'))).toBe(true);
  });
});
