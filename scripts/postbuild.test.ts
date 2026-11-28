import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { addCsp, cspFor, CSP_META_PREFIX } from './add-csp.mjs';
import { checkRoutes } from './check-routes.mjs';
import { resolveOutDir } from './postbuild.mjs';
import { writeSitemap } from './write-sitemap.mjs';

/** Plan 1D Task 1: the post-build steps on a small fake export. */
function folder(files: Record<string, string>): string {
  const root = mkdtempSync(join(tmpdir(), 'centum-post-'));
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(join(root, path, '..'), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  return root;
}

const sha = (s: string) => `'sha256-${createHash('sha256').update(s, 'utf8').digest('base64')}'`;
const page = (title: string, scripts = '') => `<!DOCTYPE html><html><head><meta charSet="utf-8"/><title>${title}</title>${scripts}</head><body></body></html>`;
const read = (root: string, path: string) => readFileSync(join(root, path), 'utf8');

describe('addCsp', () => {
  it('puts the policy right after the charset, before any script, hashing every inline script', () => {
    const inline1 = '(function(){var d=1})()';
    const inline2 = 'self.__next_f.push([1,"a\\nb"])';
    const out = folder({
      'index.html': page('Centum', `<script src="/a.js" async=""></script><script>${inline1}</script><script id="x" nonce="">${inline2}</script>`),
    });
    expect(addCsp(out)).toEqual({ pages: 1, hashes: 2 });
    const html = read(out, 'index.html');
    expect(html.indexOf(CSP_META_PREFIX)).toBeGreaterThan(html.indexOf('<meta charSet="utf-8"/>'));
    expect(html.indexOf(CSP_META_PREFIX)).toBeLessThan(html.indexOf('<script'));
    expect(html).toContain(sha(inline1));
    expect(html).toContain(sha(inline2));
    expect(html).not.toContain("'unsafe-eval'");
  });

  it('is idempotent: a second run replaces the tag', () => {
    const out = folder({ 'a/index.html': page('A · Centum', '<script>1</script>') });
    addCsp(out);
    addCsp(out);
    expect(read(out, 'a/index.html').split(CSP_META_PREFIX)).toHaveLength(2);
  });

  it('fails on a page with no head', () => {
    const out = folder({ 'index.html': '<html><body></body></html>' });
    expect(() => addCsp(out)).toThrow(/head/);
  });

  it('never allows inline or evaluated script and allows no other origin', () => {
    const policy = cspFor([sha('x')]);
    const script = /script-src ([^;]*)/.exec(policy)?.[1] ?? '';
    expect(script).toBe(`'self' ${sha('x')}`);
    expect(policy).toContain("default-src 'self'");
    expect(policy).toContain("object-src 'none'");
    expect(policy).toContain("worker-src 'self'");
    expect(policy).not.toMatch(/https?:/);
  });
});

describe('writeSitemap', () => {
  it('lists every route as an absolute URL under the site, without the not-found pages', () => {
    const out = folder({
      'index.html': page('Centum'),
      'home/index.html': page('Home · Centum'),
      'learn/chapter/index.html': page('Chapter · Centum'),
      '404/index.html': page('Centum'),
      '_not-found/index.html': page('Centum'),
      '404.html': page('Centum'),
    });
    expect(writeSitemap(out, 'https://muthu4all.github.io/centum-pcmb')).toEqual([
      'https://muthu4all.github.io/centum-pcmb/',
      'https://muthu4all.github.io/centum-pcmb/home/',
      'https://muthu4all.github.io/centum-pcmb/learn/chapter/',
    ]);
    expect(read(out, 'sitemap.xml')).toContain('<loc>https://muthu4all.github.io/centum-pcmb/home/</loc>');
  });
});

describe('checkRoutes', () => {
  it('reports a missing title, a bare "Centum" title on a route and a missing policy', () => {
    const out = folder({
      'index.html': page('Centum'),
      'home/index.html': page('Centum'),
      'learn/index.html': '<!DOCTYPE html><html><head></head><body></body></html>',
      'settings/index.html': page('Me and settings · Centum'),
    });
    addCsp(out);
    writeFileSync(join(out, 'settings/index.html'), page('Me and settings · Centum'));
    expect(checkRoutes(out).sort()).toEqual(['home/index.html: the title is only "Centum"', 'learn/index.html: no <title>', 'settings/index.html: no CSP meta tag']);
  });

  it('is clean for a good export', () => {
    const out = folder({ 'index.html': page('Centum'), 'home/index.html': page('Home · Centum'), '404.html': page('Centum') });
    addCsp(out);
    expect(checkRoutes(out)).toEqual([]);
  });
});

describe('resolveOutDir', () => {
  it('uses CENTUM_OUT_DIR under apps/web, out by default', () => {
    expect(resolveOutDir({}).replaceAll('\\', '/')).toMatch(/apps\/web\/out$/);
    expect(resolveOutDir({ CENTUM_OUT_DIR: 'out-test' }).replaceAll('\\', '/')).toMatch(/apps\/web\/out-test$/);
  });
});
