// Adds a Content-Security-Policy meta tag to every exported page (master prompt §8.2, ADR 0002). GitHub Pages
// cannot send response headers, so the policy travels in the page itself. Inline scripts (the theme script and
// Next's payload scripts) are allowed by their sha256 hashes, computed from the exact bytes in each page; no
// script is allowed by 'unsafe-inline' or 'unsafe-eval'. Styles allow 'unsafe-inline' because React and KaTeX
// write style attributes into the HTML.
// Usage: node scripts/add-csp.mjs [outDir]   (normally run by scripts/postbuild.mjs)
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

/** Every directive except the script hashes, in the order they are written. */
export const CSP_DIRECTIVES = {
  'default-src': ["'self'"],
  'script-src': ["'self'"],
  'style-src': ["'self'", "'unsafe-inline'"],
  'img-src': ["'self'", 'data:', 'blob:'],
  'font-src': ["'self'"],
  'connect-src': ["'self'"],
  'worker-src': ["'self'"],
  'manifest-src': ["'self'"],
  'object-src': ["'none'"],
  'base-uri': ["'self'"],
  'form-action': ["'none'"],
};

export const CSP_META_PREFIX = '<meta http-equiv="Content-Security-Policy" content="';
const META = /<meta http-equiv="Content-Security-Policy" content="[^"]*"\/?>/g;
/** An inline script: a <script> start tag with no src attribute, its body, and the end tag. */
const SCRIPT = /<script(\s[^>]*)?>([\s\S]*?)<\/script>/gi;
const CHARSET = /<meta charSet="[^"]*"\/?>|<meta charset="[^"]*"\/?>/i;

/** The policy for a page whose inline scripts have these hash sources ('sha256-...'). */
export function cspFor(hashes) {
  return Object.entries(CSP_DIRECTIVES)
    .map(([name, sources]) => `${name} ${(name === 'script-src' ? [...sources, ...hashes] : sources).join(' ')}`)
    .join('; ');
}

/** The hash sources of every inline script in `html`, in order, without repeats. */
export function inlineScriptHashes(html) {
  const hashes = [];
  for (const [, attrs = '', body] of html.matchAll(SCRIPT)) {
    if (/\ssrc\s*=/i.test(attrs)) continue;
    const hash = `'sha256-${createHash('sha256').update(body, 'utf8').digest('base64')}'`;
    if (!hashes.includes(hash)) hashes.push(hash);
  }
  return hashes;
}

/** `html` with its policy tag (re)written: after the charset tag, so the charset stays in the first 1024 bytes. */
export function withCsp(html) {
  const clean = html.replace(META, '');
  const hashes = inlineScriptHashes(clean);
  const tag = `${CSP_META_PREFIX}${cspFor(hashes)}"/>`;
  const charset = CHARSET.exec(clean);
  if (charset) return { html: clean.replace(charset[0], `${charset[0]}${tag}`), hashes: hashes.length };
  const head = /<head(\s[^>]*)?>/i.exec(clean);
  if (!head) throw new Error('the page has no <head>');
  return { html: clean.replace(head[0], `${head[0]}${tag}`), hashes: hashes.length };
}

/** Every .html file under `dir`, as paths relative to it. */
export function htmlFiles(dir) {
  return readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((e) => e.isFile() && e.name.endsWith('.html'))
    .map((e) => join(e.parentPath, e.name).slice(dir.length + 1).replaceAll('\\', '/'))
    .sort();
}

/** Writes the policy into every page under `outDir`. */
export function addCsp(outDir) {
  let hashes = 0;
  const files = htmlFiles(outDir);
  for (const file of files) {
    const path = join(outDir, file);
    try {
      const result = withCsp(readFileSync(path, 'utf8'));
      writeFileSync(path, result.html);
      hashes += result.hashes;
    } catch (error) {
      throw new Error(`${file}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
  return { pages: files.length, hashes };
}

const isCli = process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isCli) {
  const { resolveOutDir } = await import('./postbuild.mjs');
  const { pages, hashes } = addCsp(process.argv[2] ?? resolveOutDir(process.env));
  console.log(`add-csp: ${pages} pages, ${hashes} inline script hashes`);
}
