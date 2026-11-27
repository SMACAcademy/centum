import { describe, expect, it } from 'vitest';
import { BASE_PATH, resolveBasePath, withBase } from './basePath';

describe('resolveBasePath', () => {
  it('treats a missing or empty value as the site root', () => {
    expect(resolveBasePath(undefined)).toBe('');
    expect(resolveBasePath('')).toBe('');
  });

  it('accepts a single lower-case segment', () => {
    expect(resolveBasePath('/centum-pcmb')).toBe('/centum-pcmb');
  });

  it.each(['centum', '/Centum', '/a/b', '/centum/'])('rejects %s and names the variable', (bad) => {
    expect(() => resolveBasePath(bad)).toThrow(/NEXT_PUBLIC_BASE_PATH/);
  });
});

describe('withBase', () => {
  it('prefixes a root path with the base path', () => {
    expect(withBase('/icons/a.svg')).toBe(`${BASE_PATH}/icons/a.svg`);
  });

  it('refuses a relative path', () => {
    expect(() => withBase('icons/a.svg')).toThrow(/root path/);
  });
});
