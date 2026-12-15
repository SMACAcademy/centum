// Fails the build when an exported page has no title, a route's title is only the app name, or a page lacks the
// CSP meta tag (master prompt §10 build guards: "every route has a title").
// Usage: node scripts/check-routes.mjs [outDir]   (normally run by scripts/postbuild.mjs)
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { CSP_META_PREFIX, htmlFiles } from './add-csp.mjs';
import { NOT_ROUTES } from './write-sitemap.mjs';

/** Pages allowed to be titled just "Centum": the landing page (the root) and the not-found pages. */
const PLAIN_TITLE_OK = new Set(['index.html', ...NOT_ROUTES]);

/** The problems found, one line each; empty when every page is fine. */
export function checkRoutes(outDir) {
  const problems = [];
  for (const file of htmlFiles(outDir)) {
    const html = readFileSync(join(outDir, file), 'utf8');
    const title = /<title>([^<]*)<\/title>/.exec(html)?.[1]?.trim();
    if (!title) problems.push(`${file}: no <title>`);
    else if (title === 'Centum' && !PLAIN_TITLE_OK.has(file)) problems.push(`${file}: the title is only "Centum"`);
    if (!html.includes(CSP_META_PREFIX)) problems.push(`${file}: no CSP meta tag`);
  }
  return problems;
}

const isCli = process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isCli) {
  const { resolveOutDir } = await import('./postbuild.mjs');
  const problems = checkRoutes(process.argv[2] ?? resolveOutDir(process.env));
  for (const p of problems) console.error(`check-routes: ${p}`);
  if (problems.length > 0) process.exit(1);
  console.log('check-routes: every page has a title and a CSP');
}
